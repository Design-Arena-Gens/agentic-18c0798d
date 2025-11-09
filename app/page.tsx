"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import VoiceAgent from "../components/VoiceAgent";
import TaskManager from "../components/TaskManager";
import CatalogAssistant from "../components/CatalogAssistant";
import { classifyIntent } from "../lib/nlp";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"assistant" | "tasks" | "catalog">("assistant");
  const [voiceLog, setVoiceLog] = useState<string[]>([]);
  const taskManagerRef = useRef<{ addTaskFromText: (t: string) => void }>(null);
  const catalogRef = useRef<{ focusUpload: () => void }>(null);

  const onVoiceCommand = useCallback((text: string) => {
    setVoiceLog((prev) => [text, ...prev].slice(0, 20));
    const intent = classifyIntent(text);
    if (intent.type === "create_task") {
      setActiveTab("tasks");
      taskManagerRef.current?.addTaskFromText(intent.payload ?? text);
      return `Task created: ${intent.payload ?? text}`;
    }
    if (intent.type === "open_tasks") {
      setActiveTab("tasks");
      return "Opening tasks";
    }
    if (intent.type === "open_catalog") {
      setActiveTab("catalog");
      catalogRef.current?.focusUpload();
      return "Opening catalog assistant";
    }
    return "I captured that. What next?";
  }, []);

  const tabs = useMemo(() => [
    { id: "assistant", label: "Voice Assistant" },
    { id: "tasks", label: "Task Manager" },
    { id: "catalog", label: "Catalog Assistant" },
  ] as const, []);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="section">
        <div className="flex" style={{ justifyContent: "space-between" }}>
          <div className="flex" role="tablist" aria-label="Main sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                className="button secondary"
                style={{ background: activeTab === t.id ? "#3a5bff" : undefined }}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="badge">Alpha</span>
        </div>
      </div>

      {activeTab === "assistant" && (
        <div className="section">
          <VoiceAgent onCommand={onVoiceCommand} history={voiceLog} />
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="section">
          <TaskManager ref={taskManagerRef} />
        </div>
      )}

      {activeTab === "catalog" && (
        <div className="section">
          <CatalogAssistant ref={catalogRef} />
        </div>
      )}
    </div>
  );
}
