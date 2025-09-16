import { FormEvent, useEffect, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import type { AppDataExport } from '../types';
import './SettingsPage.css';

export default function SettingsPage(): JSX.Element {
  const { settings, updateSettings, exportData, importData, resetAllData } = useAppData();
  const [dailyGoal, setDailyGoal] = useState(settings.dailyGoal);
  const [reminderEnabled, setReminderEnabled] = useState(settings.reminderEnabled);
  const [reminderTime, setReminderTime] = useState(settings.reminderTime);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('info');

  useEffect(() => {
    setDailyGoal(settings.dailyGoal);
    setReminderEnabled(settings.reminderEnabled);
    setReminderTime(settings.reminderTime);
  }, [settings]);

  const handleSaveSettings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSettings({ dailyGoal, reminderEnabled, reminderTime });
    setStatusType('success');
    setStatusMessage('学习计划已更新，快去打卡吧！');
  };

  const handleThemeToggle = () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    updateSettings({ theme: nextTheme });
    setStatusType('success');
    setStatusMessage(`已切换为${nextTheme === 'light' ? '日间' : '夜间'}模式`);
  };

  const handleImportFile = async (event: FormEvent<HTMLInputElement>) => {
    const files = (event.currentTarget as HTMLInputElement).files;
    if (!files || !files.length) return;

    const file = files[0];
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppDataExport;
      await importData(parsed);
      setStatusType('success');
      setStatusMessage('数据导入成功，本地学习记录已更新。');
    } catch (error) {
      console.error(error);
      setStatusType('error');
      setStatusMessage('导入失败，请确认文件格式正确。');
    } finally {
      event.currentTarget.value = '';
    }
  };

  const handleReset = async () => {
    if (!window.confirm('确认重置吗？本地所有学习数据将被清除。')) return;
    await resetAllData();
    setStatusType('info');
    setStatusMessage('数据已重置，欢迎开启新的学习旅程。');
  };

  return (
    <div className="container settings-page">
      <section className="card settings-section">
        <div className="section-title">
          <span>🛠️</span>
          学习偏好
        </div>
        <form className="settings-form" onSubmit={handleSaveSettings}>
          <label className="form-field">
            <span>每日学习目标（单词数）</span>
            <input
              type="number"
              min={5}
              max={200}
              value={dailyGoal}
              onChange={(event) => setDailyGoal(Number(event.target.value))}
            />
          </label>
          <label className="form-field form-field--inline">
            <div>
              <span>学习提醒</span>
              <small>授权浏览器通知后，将在指定时间提醒复习</small>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(event) => setReminderEnabled(event.target.checked)}
              />
              <span className="slider" />
            </label>
          </label>
          {reminderEnabled ? (
            <label className="form-field">
              <span>提醒时间</span>
              <input type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} />
            </label>
          ) : null}
          <button type="submit" className="word-card__action word-card__action--primary">
            保存设置
          </button>
        </form>
      </section>

      <section className="card settings-section">
        <div className="section-title">
          <span>🌗</span>
          界面与主题
        </div>
        <div className="settings-theme">
          <p>当前主题：{settings.theme === 'light' ? '日间模式' : '夜间模式'}</p>
          <button type="button" className="theme-toggle" onClick={handleThemeToggle}>
            切换至{settings.theme === 'light' ? '夜间模式 🌙' : '日间模式 ☀️'}
          </button>
        </div>
      </section>

      <section className="card settings-section">
        <div className="section-title">
          <span>💾</span>
          数据管理
        </div>
        <div className="settings-data">
          <button type="button" className="word-card__action word-card__action--primary" onClick={exportData}>
            导出学习数据
          </button>
          <label className="word-card__action settings-upload">
            导入学习数据
            <input type="file" accept="application/json" onChange={handleImportFile} />
          </label>
          <button type="button" className="word-card__action settings-danger" onClick={handleReset}>
            清空本地数据
          </button>
        </div>
      </section>

      {statusMessage ? <div className={`settings-status settings-status--${statusType}`}>{statusMessage}</div> : null}
    </div>
  );
}
