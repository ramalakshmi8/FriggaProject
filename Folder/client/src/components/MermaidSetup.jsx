import React from "react";
import { useRef, useEffect } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "default", securityLevel:"strict",
});

const cleanMermaidChart = (diagram) => {
  if (!diagram) return "";

  let clean = diagram
    .replace(/```(?:mermaid)?/gi, "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (!clean) return "";

  if (/^(graph|flowchart)\b/i.test(clean)) {
    return clean.replace(/^(?:flowchart)\s+(?:TD|TB|BT|RL|LR)\b/i, "graph TD")
      .replace(/^(?:flowchart)\b\s*/i, "graph TD\n")
      .replace(/^(?:graph)\s+(?!TD|TB|BT|RL|LR)\b/i, "graph TD\n");
  }

  if (/-->?|---|\[[^\]]+\]|\([^)]+\)|\{[^}]+\}/.test(clean)) {
    return `graph TD\n${clean}`;
  }

  const label = clean
    .replace(/[\r\n]+/g, " ")
    .replace(/["]/g, "'")
    .trim();
  return label ? `graph TD\nN1["${label}"]` : "";
};

const safeLabel = (label) => {
  const cleaned = String(label)
    .replace(/["'\[\]{}()]/g, " ")
    .replace(/[^a-zA-Z0-9 .,\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.slice(0, 60) || "Node";
};

const fallbackChart = (diagram) => {
  const labels = [];
  const bracketedLabels = diagram.match(/\[[^\]\n]+\]/g) || [];

  bracketedLabels.forEach((match) => {
    const label = safeLabel(match.slice(1, -1));
    if (!labels.includes(label)) labels.push(label);
  });

  if (labels.length === 0) {
    const text = String(diagram)
      .replace(/```(?:mermaid)?/gi, "")
      .replace(/^(?:graph|flowchart)\s+(?:TD|TB|BT|RL|LR)?\s*/i, "")
      .replace(/[-=><()[\]{}]/g, " ")
      .replace(/[^\w\s.,-]/g, " ");
    text
      .split(/\n+/)
      .flatMap((line) => line.split(/[;:.!?]/))
      .map(safeLabel)
      .filter((label) => label !== "Node")
      .forEach((label) => {
        if (!labels.includes(label)) labels.push(label);
      });
  }

  const nodes = (labels.length ? labels.slice(0, 15) : ["Diagram"])
    .map((label, index) => `N${index + 1}["${label}"]`)
    .join("\n");
  return labels.length > 1
    ? `graph TD\n${nodes}\n${labels
        .slice(1)
        .map((_, index) => `N${index + 1} --> N${index + 2}`)
        .join("\n")}`
    : `graph TD\n${nodes}`;
};
const MermaidSetup = ({ diagram }) => {
  const containerRef = useRef(null);
  useEffect(() => {
    if (!diagram || !containerRef.current) {
      return;
    }
    const renderDiagram = async () => {
      try {
        containerRef.current.innerHTML = "";
        // const uniqueId = `mermaid-${Math.random}`;
        // const uniqueId = `mermaid-${Math.random()}`;
        const uniqueId = `mermaid-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        const malformedHeader = /^(?:graph|flowchart)\s+(?:TD|TB|BT|RL|LR)[^\n]*\[/i.test(diagram);
        const labelOnlyEdge = /(?:^|\n)\s*\[[^\]]+\]\s*(?:-->|---)/m.test(diagram);
        let safeChart = malformedHeader || labelOnlyEdge
          ? fallbackChart(diagram)
          : cleanMermaidChart(diagram);
        try {
          await mermaid.parse(safeChart);
        } catch {
          safeChart = fallbackChart(diagram);
        }
        const { svg } = await mermaid.render(uniqueId, safeChart);
        if(containerRef.current)containerRef.current.innerHTML = svg;
      } catch (err) {
        console.error("Error rendering mermaid diagram:", err);
        if (containerRef.current) {
          containerRef.current.innerHTML =
            '<p class="text-sm text-gray-500">Unable to render this diagram.</p>';
        }
      }
    };
    renderDiagram();
  }, [diagram]);
  return (
    <div className="bg-white border rounded-lg p-4 overflow-x-auto">
      <div ref={containerRef} />
    </div>
  );
};

export default MermaidSetup;
