package main

import (
	"context"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type Status string

const (
	StatusPending   Status = "pending"
	StatusTriggered Status = "triggered"
	StatusDismissed Status = "dismissed"
)

type Reminder struct {
	ID          string    `json:"id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	TriggerAt   time.Time `json:"trigger_at"`
	CreatedAt   time.Time `json:"created_at"`
	Status      Status    `json:"status"`
}

type App struct {
	ctx       context.Context
	mu        sync.Mutex
	reminders []Reminder
	storePath string
}

func NewApp() *App {
	home, _ := os.UserHomeDir()
	dir := filepath.Join(home, ".matrix-reminder")
	_ = os.MkdirAll(dir, 0755)
	return &App{
		storePath: filepath.Join(dir, "reminders.json"),
		reminders: []Reminder{},
	}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.loadReminders()
	go a.checkLoop()
}

func (a *App) loadReminders() {
	data, err := os.ReadFile(a.storePath)
	if err != nil {
		return
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	_ = json.Unmarshal(data, &a.reminders)
}

func (a *App) saveReminders() {
	data, _ := json.MarshalIndent(a.reminders, "", "  ")
	tmp := a.storePath + ".tmp"
	_ = os.WriteFile(tmp, data, 0644)
	_ = os.Rename(tmp, a.storePath)
}

func (a *App) checkLoop() {
	ticker := time.NewTicker(1 * time.Second)
	defer ticker.Stop()
	for range ticker.C {
		a.mu.Lock()
		for i, r := range a.reminders {
			if r.Status == StatusPending && time.Now().After(r.TriggerAt) {
				a.reminders[i].Status = StatusTriggered
				a.saveReminders()
				triggered := a.reminders[i]
				a.mu.Unlock()
				// 窗口置顶 + 显示
				runtime.WindowShow(a.ctx)
				runtime.WindowSetAlwaysOnTop(a.ctx, true)
				// 发事件给前端
				runtime.EventsEmit(a.ctx, "reminder:due", triggered)
				a.mu.Lock()
			}
		}
		a.mu.Unlock()
	}
}

// ── Public API ─────────────────────────────────────────────

func (a *App) GetReminders() []Reminder {
	a.mu.Lock()
	defer a.mu.Unlock()
	result := make([]Reminder, len(a.reminders))
	copy(result, a.reminders)
	return result
}

func (a *App) AddReminder(title, triggerAt, description string) (Reminder, error) {
	t, err := time.ParseInLocation("2006-01-02 15:04", triggerAt, time.Local)
	if err != nil {
		return Reminder{}, fmt.Errorf("invalid time format, use: 2006-01-02 15:04")
	}
	if t.Before(time.Now()) {
		return Reminder{}, fmt.Errorf("trigger time must be in the future")
	}
	r := Reminder{
		ID:          uuid.New().String(),
		Title:       title,
		Description: description,
		TriggerAt:   t,
		CreatedAt:   time.Now(),
		Status:      StatusPending,
	}
	a.mu.Lock()
	a.reminders = append(a.reminders, r)
	a.saveReminders()
	a.mu.Unlock()
	return r, nil
}

func (a *App) DeleteReminder(id string) []Reminder {
	a.mu.Lock()
	defer a.mu.Unlock()
	newList := make([]Reminder, 0, len(a.reminders))
	for _, r := range a.reminders {
		if r.ID != id {
			newList = append(newList, r)
		}
	}
	a.reminders = newList
	a.saveReminders()
	result := make([]Reminder, len(a.reminders))
	copy(result, a.reminders)
	return result
}

func (a *App) DismissReminder(id string) []Reminder {
	a.mu.Lock()
	defer a.mu.Unlock()
	for i, r := range a.reminders {
		if r.ID == id {
			a.reminders[i].Status = StatusDismissed
			break
		}
	}
	a.saveReminders()
	// 关闭置顶
	runtime.WindowSetAlwaysOnTop(a.ctx, false)
	result := make([]Reminder, len(a.reminders))
	copy(result, a.reminders)
	return result
}

func (a *App) ClearHistory() []Reminder {
	a.mu.Lock()
	defer a.mu.Unlock()
	newList := make([]Reminder, 0, len(a.reminders))
	for _, r := range a.reminders {
		if r.Status == StatusPending {
			newList = append(newList, r)
		}
	}
	a.reminders = newList
	a.saveReminders()
	result := make([]Reminder, len(a.reminders))
	copy(result, a.reminders)
	return result
}

// GetSystemSounds 返回可用的 macOS 系统声音列表
func (a *App) GetSystemSounds() []string {
	return []string{
		"Glass", "Ping", "Tink", "Hero", "Basso",
		"Funk", "Blow", "Bottle", "Frog", "Morse",
		"Pop", "Purr", "Sosumi", "Submarine",
	}
}

// PlaySound 播放指定的系统声音
func (a *App) PlaySound(name string) error {
	if name == "" {
		name = "Glass"
	}
	path := fmt.Sprintf("/System/Library/Sounds/%s.aiff", name)
	return exec.Command("afplay", path).Start()
}
