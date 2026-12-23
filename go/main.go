// API Pad — portable Windows host (WebView2)
// Serves the embedded single-file app from a local 127.0.0.1 server (secure context),
// persists data.json next to the exe, and bridges native HTTP key-testing (no CORS).
package main

import (
	_ "embed"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

//go:embed assets/app.html
var appHTML []byte

const appVersion = "2.2.0"

var keepMutex windows.Handle

func utf16p(s string) *uint16 {
	p, _ := windows.UTF16PtrFromString(s)
	return p
}

func msgBox(title, text string) {
	_, _ = windows.MessageBox(0, utf16p(text), utf16p(title), windows.MB_OK|windows.MB_ICONINFORMATION)
}

func alreadyRunning() bool {
	h, err := windows.CreateMutex(nil, false, utf16p("Local\\ApiPad-2E9A1C-SingleInstance"))
	if err == windows.ERROR_ALREADY_EXISTS {
		return true
	}
	keepMutex = h
	return false
}

func canWriteDir(dir string) bool {
	if dir == "" || dir == "." {
		return false
	}
	f := filepath.Join(dir, ".apipad-write-test")
	if err := os.WriteFile(f, []byte("ok"), 0o644); err != nil {
		return false
	}
	_ = os.Remove(f)
	return true
}

func loadFile(path string) string {
	b, err := os.ReadFile(path)
	if err != nil {
		return ""
	}
	return string(b)
}

// saveFile writes atomically and rotates the previous version into data.json.bak
func saveFile(path, data string) map[string]interface{} {
	if b, err := os.ReadFile(path); err == nil {
		_ = os.WriteFile(path+".bak", b, 0o644)
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, []byte(data), 0o644); err != nil {
		return map[string]interface{}{"ok": false, "err": err.Error()}
	}
	if err := os.Rename(tmp, path); err != nil {
		return map[string]interface{}{"ok": false, "err": err.Error()}
	}
	return map[string]interface{}{"ok": true, "path": path, "err": ""}
}

// doHTTP performs the native key-test request (no CORS, no browser limits).
func doHTTP(url string, headers map[string]interface{}, body string) map[string]interface{} {
	start := time.Now()
	res := map[string]interface{}{"status": 0, "ok": false, "latencyMs": int64(0), "body": "", "err": ""}
	method := "GET"
	var reqBody io.Reader
	if strings.TrimSpace(body) != "" {
		method = "POST"
		reqBody = strings.NewReader(body)
	}
	req, err := http.NewRequest(method, url, reqBody)
	if err != nil {
		res["err"] = err.Error()
		return res
	}
	for k, v := range headers {
		if s, ok := v.(string); ok {
			req.Header.Set(k, s)
		}
	}
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		msg := err.Error()
		if strings.Contains(msg, "Client.Timeout") || strings.Contains(msg, "context deadline exceeded") {
			msg = "timeout"
		}
		res["err"] = msg
		return res
	}
	defer resp.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(resp.Body, 64*1024))
	res["status"] = resp.StatusCode
	res["ok"] = resp.StatusCode >= 200 && resp.StatusCode < 300
	res["body"] = string(b)
	res["latencyMs"] = time.Since(start).Milliseconds()
	return res
}

func exportFile(exeDir, name, content string) map[string]interface{} {
	name = filepath.Base(strings.TrimSpace(name))
	if name == "" || name == "." || name == ".." {
		name = "apipad-export.txt"
	}
	if !strings.HasSuffix(name, ".json") && !strings.HasSuffix(name, ".env") && !strings.HasSuffix(name, ".txt") {
		name += ".txt"
	}
	dir := filepath.Join(exeDir, "Exports")
	_ = os.MkdirAll(dir, 0o755)
	p := filepath.Join(dir, name)
	if err := os.WriteFile(p, []byte(content), 0o644); err != nil {
		return map[string]interface{}{"ok": false, "path": "", "err": err.Error()}
	}
	return map[string]interface{}{"ok": true, "path": p, "err": ""}
}

func reveal(path string) {
	if st, err := os.Stat(path); err == nil && !st.IsDir() {
		_ = exec.Command("explorer.exe", "/select,", path).Start()
		return
	}
	dir := path
	if st, err := os.Stat(path); err != nil || !st.IsDir() {
		dir = filepath.Dir(path)
	}
	_ = exec.Command("explorer.exe", dir).Start()
}

func main() {
	if alreadyRunning() {
		msgBox("API Pad", "API Pad is already running.\n\n(نسخه‌ی دیگری از برنامه در حال اجراست)")
		return
	}

	exePath, _ := os.Executable()
	exeDir := ""
	if exePath != "" {
		exeDir = filepath.Dir(exePath)
	}
	dataPath := filepath.Join(exeDir, "data.json")
	if exeDir == "" || !canWriteDir(exeDir) {
		if conf, err := os.UserConfigDir(); err == nil {
			_ = os.MkdirAll(filepath.Join(conf, "ApiPad"), 0o755)
			dataPath = filepath.Join(conf, "ApiPad", "data.json")
		} else {
			dataPath = "data.json"
		}
	}

	// local server → localhost is a secure context (WebCrypto/clipboard available)
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		msgBox("API Pad", "Cannot start local server: "+err.Error())
		return
	}
	port := ln.Addr().(*net.TCPAddr).Port
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		_, _ = w.Write(appHTML)
	})
	srv := &http.Server{Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	go func() { _ = srv.Serve(ln) }()

	cacheDir := filepath.Join(os.TempDir(), "ApiPad-WebView2")
	wv := webview2.NewWithOptions(webview2.WebViewOptions{
		Debug:     false,
		AutoFocus: true,
		DataPath:  cacheDir,
		WindowOptions: webview2.WindowOptions{
			Title:  "API Pad",
			Width:  1240,
			Height: 820,
			IconId: 2,
			Center: true,
		},
	})
	if wv == nil {
		_ = srv.Close()
		msgBox("API Pad — WebView2",
			"Microsoft Edge WebView2 Runtime is required to run API Pad.\n\nDownload:\nhttps://developer.microsoft.com/microsoft-edge/webview2/\n\n(Windows 10/11 usually already has it installed)")
		return
	}
	defer wv.Destroy()

	_ = wv.Bind("padLoad", func() string { return loadFile(dataPath) })
	_ = wv.Bind("padSave", func(data string) map[string]interface{} { return saveFile(dataPath, data) })
	_ = wv.Bind("padHttp", func(url string, headers map[string]interface{}, body string) map[string]interface{} {
		return doHTTP(url, headers, body)
	})
	_ = wv.Bind("padExport", func(name, content string) map[string]interface{} { return exportFile(exeDir, name, content) })
	_ = wv.Bind("padReveal", func(path string) string { reveal(path); return "ok" })
	_ = wv.Bind("padPath", func() map[string]interface{} {
		return map[string]interface{}{"data": dataPath, "exe": exePath, "version": appVersion}
	})

	wv.Navigate(fmt.Sprintf("http://127.0.0.1:%d/", port))
	wv.Run()
	_ = srv.Close()
}
