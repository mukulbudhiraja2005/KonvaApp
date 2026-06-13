"use client";

import { useEffect, useRef, useState } from "react";
import Konva from "konva";

export default function WindowPractice() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const [splitCount, setSplitCount] = useState(1);
  const [selectedPanel, setSelectedPanel] = useState<number | null>(null);
  const [panelSettings, setPanelSettings] = useState<{ [key: number]: { angle: number; corner: boolean } }>({});

  function drawAngleLabel(
    layer: Konva.Layer,
    x: number,
    y: number,
    w: number,
    index: number,
    panelSettings: any
  ) {
    const angle = panelSettings[index]?.angle ?? 90;

    const boxWidth = 50;
    const boxHeight = 25;

    const boxX = x + w / 2 - boxWidth / 2;
    const boxY = y + 40;

    //  BOX
    const rect = new Konva.Rect({
      x: boxX,
      y: boxY,
      width: boxWidth,
      height: boxHeight,
      fill: "#eee",
      stroke: "#333",
      cornerRadius: 4,
    });

    //  TEXT
    const text = new Konva.Text({
      x: boxX,
      y: boxY + 5,
      width: boxWidth,
      align: "center",
      text: String(angle),
      fontSize: 14,
      fill: "#000",
    });

    layer.add(rect);
    layer.add(text);
  }
  function drawCustomArc(
    layer: Konva.Layer,
    x: number,
    y: number,
    w: number,
    h: number,
    index: number,
    total: number
  ) {
    const points: number[] = [];

    const isFirst = index === 0;
    const isLast = index === total - 1;
    const isCenter = total % 2 === 1 && index === Math.floor(total / 2);

    if (isCenter) return;

    let cx = 0;
    let cy = y;
    let start = 0;
    let end = 0;

    const radius = 25;

    if (isFirst) {
      cx = x + w;
      start = -70;
      end = -10;
      for (let a = start; a <= end; a += 2) {
        const rad = (a * Math.PI) / 180;

        const px = cx + radius * Math.sin(rad);
        const py = cy + radius * Math.cos(rad);

        points.push(px, py);
      }
    }

    else if (isLast) {
      cx = x;
      start = 20;
      end = 90;
      for (let a = start; a <= end; a += 2) {
        const rad = (a * Math.PI) / 180;

        const px = cx + radius * Math.cos(rad);
        const py = cy + radius * Math.sin(rad);

        points.push(px, py);
      }
    }

    else {
      const center = Math.floor(total / 2);

      let adjustedIndex = index;
      if (total % 2 === 1 && index > center) {
        adjustedIndex = index - 1;
      }

      const isEvenFromCenter = adjustedIndex % 2 === 0;

      if (isEvenFromCenter) {

        cx = x;
        start = 0;
        end = 80;
      } else {

        cx = x + w;
        start = -70;
        end = 0;
      }

      for (let a = start; a <= end; a += 2) {
        const rad = (a * Math.PI) / 180;

        const px = cx + radius * Math.sin(rad);
        const py = cy + radius * Math.cos(rad);

        points.push(px, py);
      }
    }

    layer.add(
      new Konva.Line({
        points,
        stroke: "#000000",
        strokeWidth: 3,
        tension: 0.4,
        lineCap: "round",
        lineJoin: "round",
        listening: false,
      })
    );
    drawAngleLabel(layer, x, y, w, index, panelSettings);
  }

  function drawPanel(
    layer: Konva.Layer,
    x: number,
    y: number,
    w: number,
    h: number,
    index: number
  ) {
    const isSelected = selectedPanel === index;
    const settings = panelSettings[index] || { angle: 90 };
    const angle = settings.angle;

    const center = Math.floor(splitCount / 2);
    const isCenter = splitCount % 2 === 1 && index === center;

    const isTilted = angle !== 90;
    const offset = isTilted ? w * 0.25 : 0;

    let points: number[] = [];


    if (angle === 90 || isCenter) {
      //  NORMAL RECT
      points = [
        x, y,
        x + w, y,
        x + w, y + h,
        x, y + h
      ];
    }
    else if (index < center) {
      //  LEFT PANELS (left tilt)
      points = [
        x + offset, y + 30,
        x + w, y,
        x + w, y + h,
        x + 50, y + h + 70
      ];
    }
    // else if (index < center) {

    //   const next = panelSettings[index + 1];

    //   if (next && next.angle !== 90) {
    //     //  next panel tilted hai → uske according adjust
    //     points = [
    //       x + offset, y+30,
    //       x + w, y,
    //       x + w, y + h,
    //       x + offset, y + h+70
    //     ];
    //   } else {
    //     //  normal left tilt
    //     points = [
    //       x + offset , y+70,
    //       x + w , y,
    //       x + w, y + h,
    //       x+50, y + h+70
    //     ];
    //   }
    // }

    else {
      //  RIGHT PANELS (right tilt)
      points = [
        x, y,
        x + w - offset, y + 30,
        x + w - 50, y + h + 70,
        x, y + h
      ];

    }
    // else {

    //   const prev = panelSettings[index - 1];

    //   if (prev && prev.angle !== 90) {
    //     //  previous tilted hai → adjust
    //     points = [
    //       x , y,
    //       x + w - offset, y+30,
    //       x + w - offset, y + h,
    //       x, y + h-10
    //     ];
    //   } else {
    //     //  normal right tilt
    //     points = [
    //       x , y,
    //       x + w - offset, y+30,
    //       x + w-50, y + h+70,
    //       x, y + h
    //     ];
    //   }
    // }
    const shape = new Konva.Line({
      points,
      closed: true,
      stroke: isSelected ? "orange" : "#5a2d0c",
      strokeWidth: 6,
      fill: "#fff",
      listening: true,
    });

    shape.on("click", () => {
      setSelectedPanel(index);
      setPanelSettings(prev => ({
        ...prev,
        [index]: prev[index] || { angle: 90, corner: false }
      }));
    });

    layer.add(shape);

    //  INNER BORDER 1
    layer.add(
      new Konva.Line({
        points: points.map((p, i) => i % 2 === 0 ? p + 6 : p + 6),
        closed: true,
        stroke: "#caa472",
        strokeWidth: 3,
        listening: false,
      })
    );

    //  INNER BORDER 2
    layer.add(
      new Konva.Line({
        points: points.map((p, i) => i % 2 === 0 ? p + 10 : p + 10),
        closed: true,
        stroke: "#9ecae1",
        strokeWidth: 2,
        listening: false,
      })
    );
    //  ARC
    if (settings.corner) {
      drawCustomArc(layer, x, y, w, h, index, splitCount);
    }
    return points;
  }
  function renderPanels() {
    const stage = stageRef.current!;
    stage.destroyChildren();

    const layer = new Konva.Layer();
    stage.add(layer);

    const totalWidth = 700;
    const startX = 50;
    const startY = 50;
    const height = 500;

    const gap = 8;
    const totalGap = gap * (splitCount - 1);
    const panelWidth = (totalWidth - totalGap) / splitCount;
    let currentX = startX;

    for (let i = 0; i < splitCount; i++) {
      drawPanel(layer, currentX, startY, panelWidth, height, i);
      currentX += panelWidth;
    }


    layer.draw();
  }
  // INIT
  useEffect(() => {
    const stage = new Konva.Stage({
      container: containerRef.current!,
      width: 1500,
      height: 800,
    });

    stageRef.current = stage;
    renderPanels();
  }, []);
  const current = selectedPanel !== null ? panelSettings[selectedPanel] : null;

  // UPDATE
  useEffect(() => {
    renderPanels();
  }, [splitCount, selectedPanel, panelSettings]);

  return (
    <div style={{ padding: "40px", background: "#eaeaea" }}>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "15px",
          background: "#000",
          padding: "10px",
          borderRadius: "8px",
          alignItems: "center",
        }}
      >
        {/* SPLIT */}
        <select
          value={splitCount}
          onChange={(e) => setSplitCount(Number(e.target.value))}
          style={{ background: "#222", color: "#fff", padding: "6px" }}
        >
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={4}>4</option>
          <option value={5}>5</option>
        </select>

        {/* CORNER */}
        <label style={{ color: "white" }}>Corner:</label>

        <select
          value={current?.corner ? "yes" : "no"}
          onChange={(e) => {
            if (selectedPanel === null) return;

            setPanelSettings(prev => ({
              ...prev,
              [selectedPanel]: {
                ...prev[selectedPanel],
                corner: e.target.value === "yes",
                angle: prev[selectedPanel]?.angle ?? 90
              }
            }));
          }}
          style={{ background: "#222", color: "#fff", padding: "6px" }}
        >
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </select>
        {/* ANGLE */}
        <label style={{ color: "white" }}>Angle:</label>
        <input
          type="number"
          value={current?.angle ?? 90}
          onChange={(e) => {
            if (selectedPanel === null) return;

            const val = Number(e.target.value);

            setPanelSettings(prev => ({
              ...prev,
              [selectedPanel]: {
                ...prev[selectedPanel],
                angle: val,
                corner: prev[selectedPanel]?.corner ?? false
              }
            }));
          }}
          style={{
            width: "60px",
            background: "#222",
            color: "#fff",
            border: "1px solid #555",
            padding: "5px",
          }}
        />
      </div>

      {/* CANVAS */}
      <div
        ref={containerRef}
        style={{
          border: "2px solid black",
          background: "#fff",
          height: "800px"
        }}
      />
    </div>
  );
}

