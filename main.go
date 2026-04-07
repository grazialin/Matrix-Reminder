package main

import (
	"embed"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/mac"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	app := NewApp()

	err := wails.Run(&options.App{
		Title:     "Matrix Reminder",
		Width:     1050,
		Height:    700,
		MinWidth:  800,
		MinHeight: 580,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		// 纯黑背景
		BackgroundColour: &options.RGBA{R: 0, G: 0, B: 0, A: 255},
		OnStartup:        app.startup,
		Bind: []interface{}{
			app,
		},
		// 关闭窗口 = 完全退出进程（不留后台）
		// Wails 默认行为：窗口关闭时退出 app，这里显式确认
		Mac: &mac.Options{
			TitleBar:             mac.TitleBarHiddenInset(),
			WebviewIsTransparent: false,
			WindowIsTranslucent:  false,
			// macOS: 关闭窗口 = 退出，不驻留 Dock
			OnFileOpen: func(filePath string) {},
		},
		// 单实例：防止重复打开多个窗口
		SingleInstanceLock: &options.SingleInstanceLock{
			UniqueId: "com.matrix-reminder.app",
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
