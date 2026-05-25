import { useRef, useEffect, useCallback, useState } from 'react';

const DEFAULT_COLOR = '#000000';
const DEFAULT_WIDTH = 2;
const ERASER_WIDTH = 24;
const TEXT_FONT_SIZE = 20;

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function parseContent(content) {
  if (!content) return [];
  try {
    const data = typeof content === 'string' ? JSON.parse(content) : content;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function drawItem(ctx, item) {
  if (!ctx) return;
  const type = item.type || 'stroke';
  if (type === 'stroke') {
    const points = item.points || [];
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = item.color || DEFAULT_COLOR;
    ctx.lineWidth = item.width ?? DEFAULT_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  } else if (type === 'eraser') {
    const points = item.points || [];
    if (points.length < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = item.width ?? ERASER_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
    ctx.restore();
  } else if (type === 'text') {
    const text = item.text || '';
    if (!text) return;
    const fontSize = item.fontSize ?? TEXT_FONT_SIZE;
    const fontWeight = item.fontWeight === 'bold' ? 'bold' : 'normal';
    const fontStyle = item.fontStyle === 'italic' ? 'italic' : 'normal';
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px sans-serif`;
    ctx.fillStyle = item.color || DEFAULT_COLOR;
    ctx.textBaseline = 'top';
    ctx.fillText(text, item.x ?? 0, item.y ?? 0);
  }
}

function drawAll(ctx, items, width, height) {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  items.forEach((item) => drawItem(ctx, item));
}

export default function WhiteboardCanvas({
  content,
  onContentChange,
  canEdit,
  width = 800,
  height = 500,
}) {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState('pen');
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [penColor, setPenColor] = useState(DEFAULT_COLOR);
  const [penWidth, setPenWidth] = useState(DEFAULT_WIDTH);
  const [isDrawing, setIsDrawing] = useState(false);
  const [textInput, setTextInput] = useState(null);
  const currentStrokeRef = useRef(null);
  const strokesRef = useRef(parseContent(content));

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawAll(ctx, strokesRef.current, canvas.width, canvas.height);
    // Always re-draw the in-progress stroke so a server-sync never erases it mid-draw
    const cur = currentStrokeRef.current;
    if (cur && cur.points.length >= 2) drawItem(ctx, cur);
  }, []);

  useEffect(() => {
    const incoming = parseContent(content);
    // Skip stale echoes (fewer strokes = older state) but always apply a clear (length 0)
    if (incoming.length === 0 || incoming.length >= strokesRef.current.length) {
      strokesRef.current = incoming;
      redraw();
    }
  }, [content, redraw]);

  // Returns logical canvas coordinates from a pointer/touch event
  const getPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  // Returns CSS-pixel position of a logical coordinate (for overlay elements)
  const toCssPos = (lx, ly) => {
    const canvas = canvasRef.current;
    if (!canvas) return { left: lx, top: ly };
    const scaleX = canvas.clientWidth / canvas.width;
    const scaleY = canvas.clientHeight / canvas.height;
    return {
      left: Math.min(lx * scaleX, canvas.clientWidth - 140),
      top: Math.min(ly * scaleY, canvas.clientHeight - 80),
    };
  };

  const pushAndSync = useCallback(
    (newItem) => {
      const next = [...strokesRef.current, newItem];
      strokesRef.current = next;
      onContentChange(JSON.stringify(next));
    },
    [onContentChange]
  );

  const handleUndo = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    redraw();
    onContentChange(JSON.stringify(next));
  }, [onContentChange, redraw]);

  const handleStart = (e) => {
    if (!canEdit) return;
    e.preventDefault();
    const point = getPoint(e);
    if (!point) return;

    if (tool === 'text') {
      setTextInput({ x: point.x, y: point.y });
      return;
    }

    setIsDrawing(true);
    const isEraser = tool === 'eraser';
    currentStrokeRef.current = {
      type: isEraser ? 'eraser' : 'stroke',
      id: genId(),
      points: [point],
      width: isEraser ? ERASER_WIDTH : penWidth,
      ...(isEraser ? {} : { color: penColor }),
    };
  };

  const handleMove = (e) => {
    if (!canEdit || !isDrawing || tool === 'text') return;
    e.preventDefault();
    const point = getPoint(e);
    if (!point || !currentStrokeRef.current) return;
    currentStrokeRef.current.points.push(point);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      const s = currentStrokeRef.current;
      const pts = s.points;
      if (s.type === 'eraser') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
      }
    }
  };

  const handleEnd = (e) => {
    if (!canEdit || tool === 'text' || !isDrawing) return;
    e.preventDefault();
    setIsDrawing(false);
    const stroke = currentStrokeRef.current;
    currentStrokeRef.current = null;
    if (stroke && stroke.points.length >= 2) {
      pushAndSync(stroke);
    }
  };

  const handleTextSubmit = (text) => {
    if (!text.trim() || !textInput) {
      setTextInput(null);
      return;
    }
    const item = {
      type: 'text',
      id: genId(),
      x: textInput.x,
      y: textInput.y,
      text: text.trim(),
      fontSize: TEXT_FONT_SIZE,
      fontWeight: bold ? 'bold' : 'normal',
      fontStyle: italic ? 'italic' : 'normal',
      color: penColor,
    };
    pushAndSync(item);
    setTextInput(null);
  };

  const cursor = !canEdit ? 'default' : tool === 'text' ? 'text' : tool === 'eraser' ? 'cell' : 'crosshair';

  const textOverlayStyle = textInput ? toCssPos(textInput.x, textInput.y) : {};

  return (
    <div className="flex flex-col gap-2">
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-gray-100 rounded-lg border border-gray-200">
          {/* Tools */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
            <button
              type="button"
              title="Pen"
              onClick={() => setTool('pen')}
              className={`p-2 rounded ${tool === 'pen' ? 'bg-blue-100 ring-1 ring-blue-300' : 'hover:bg-gray-200'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              type="button"
              title="Text"
              onClick={() => setTool('text')}
              className={`p-2 rounded ${tool === 'text' ? 'bg-blue-100 ring-1 ring-blue-300' : 'hover:bg-gray-200'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              type="button"
              title="Eraser"
              onClick={() => setTool('eraser')}
              className={`p-2 rounded ${tool === 'eraser' ? 'bg-blue-100 ring-1 ring-blue-300' : 'hover:bg-gray-200'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>

          {/* Text formatting */}
          {tool === 'text' && (
            <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
              <button
                type="button"
                title="Bold"
                onClick={() => setBold((b) => !b)}
                className={`p-2 rounded ${bold ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
              >
                <span className="font-bold text-sm">B</span>
              </button>
              <button
                type="button"
                title="Italic"
                onClick={() => setItalic((i) => !i)}
                className={`p-2 rounded ${italic ? 'bg-gray-300' : 'hover:bg-gray-200'}`}
              >
                <span className="italic text-sm">I</span>
              </button>
            </div>
          )}

          {/* Color + width (pen/text) */}
          {(tool === 'pen' || tool === 'text') && (
            <div className="flex items-center gap-2 border-r border-gray-300 pr-2">
              <input
                type="color"
                value={penColor}
                onChange={(e) => setPenColor(e.target.value)}
                className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                title="Color"
              />
              {tool === 'pen' && (
                <select
                  value={penWidth}
                  onChange={(e) => setPenWidth(Number(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                >
                  {[1, 2, 4, 6, 8].map((w) => (
                    <option key={w} value={w}>{w}px</option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Undo */}
          <button
            type="button"
            title="Undo"
            onClick={handleUndo}
            className="p-2 rounded hover:bg-gray-200 ml-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6M3 10l6-6" />
            </svg>
          </button>
        </div>
      )}

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            cursor,
            touchAction: 'none',
            maxWidth: '100%',
            display: 'block',
          }}
        />
        {textInput && (
          <div
            className="absolute bg-white border-2 border-blue-400 rounded shadow-lg p-1 min-w-[120px]"
            style={textOverlayStyle}
          >
            <input
              type="text"
              autoFocus
              placeholder="Type here…"
              className="w-full px-2 py-1 border-0 outline-none text-base"
              style={{
                fontWeight: bold ? 'bold' : 'normal',
                fontStyle: italic ? 'italic' : 'normal',
                fontSize: `${TEXT_FONT_SIZE}px`,
                color: penColor,
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTextSubmit(e.target.value);
                if (e.key === 'Escape') setTextInput(null);
              }}
              onBlur={(e) => handleTextSubmit(e.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
