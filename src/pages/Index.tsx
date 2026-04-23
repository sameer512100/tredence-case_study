import { useState } from "react";
import { FlaskConical, RotateCcw, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/workflow/Sidebar";
import { Canvas } from "@/workflow/Canvas";
import { NodeForm } from "@/workflow/forms/NodeForm";
import { SandboxPanel } from "@/workflow/SandboxPanel";
import { useWorkflowStore } from "@/workflow/store";
import { toast } from "@/hooks/use-toast";

const Index = () => {
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const { nodes, edges, reset } = useWorkflowStore();

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workflow.json";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "workflow.json downloaded." });
  };

  const importJson = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        useWorkflowStore.setState({
          nodes: parsed.nodes ?? [],
          edges: parsed.edges ?? [],
          selectedId: null,
        });
        toast({ title: "Imported", description: `${parsed.nodes?.length ?? 0} nodes loaded.` });
      } catch {
        toast({ title: "Import failed", description: "Invalid JSON file.", variant: "destructive" });
      }
    };
    input.click();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card/60 px-5 py-3 backdrop-blur">
          <div>
            <h1 className="text-base font-semibold leading-tight">HR Workflow Designer</h1>
            <p className="text-xs text-muted-foreground">
              Drag nodes · wire steps · simulate end-to-end
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={importJson}>
              <Upload className="mr-1.5 h-3.5 w-3.5" /> Import
            </Button>
            <Button variant="outline" size="sm" onClick={exportJson}>
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export
            </Button>
            <Button variant="outline" size="sm" onClick={reset}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
            </Button>
            <Button
              size="sm"
              className="bg-gradient-primary text-primary-foreground hover:opacity-90"
              onClick={() => setSandboxOpen((v) => !v)}
            >
              <FlaskConical className="mr-1.5 h-3.5 w-3.5" />
              {sandboxOpen ? "Hide Sandbox" : "Open Sandbox"}
            </Button>
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="relative min-w-0 flex-1">
            <Canvas />
          </div>
          <aside className="flex w-[340px] shrink-0 flex-col border-l border-border bg-card">
            <NodeForm />
          </aside>
          <SandboxPanel open={sandboxOpen} onClose={() => setSandboxOpen(false)} />
        </div>
      </main>
    </div>
  );
};

export default Index;
