import React from 'react';
import { Line, Rect, Circle, Arrow, Group, Text as KonvaText } from 'react-konva';
import { CanvasElement } from '../../types/whiteboard';
import { StickyNote } from './StickyNote';
import { TextItem } from './TextItem';
import { URLImage } from './URLImage';
import { computeElbowPoints, getArrowMidpoint } from '../../utils/connectorUtils';
import Konva from 'konva';

interface ElementRendererProps {
  element: CanvasElement;
  isSelected: boolean;
  onSelect: (id: string, e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onChange: (id: string, newAttrs: Partial<CanvasElement>) => void;
  onDragStart?: (id: string, e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragMove?: (id: string, e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd?: (id: string, e: Konva.KonvaEventObject<DragEvent>) => void;
  onStartEditing: (id: string, stageBox: any) => void;
  isEditing: boolean;
}

export const ElementRenderer: React.FC<ElementRendererProps> = ({
  element,
  isSelected,
  onSelect,
  onChange,
  onDragStart,
  onDragMove,
  onDragEnd,
  onStartEditing,
  isEditing,
}) => {
  const handleSelect = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    onSelect(element.id, e);
  };

  const handleChange = (newAttrs: Partial<CanvasElement>) => {
    onChange(element.id, newAttrs);
  };

  switch (element.type) {
    case 'pen':
      return (
        <Line
          id={element.id}
          points={element.points}
          stroke={element.color}
          strokeWidth={element.strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          draggable={!element.locked}
          onClick={handleSelect}
          onTap={handleSelect}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              const dx = e.target.x();
              const dy = e.target.y();
              e.target.position({ x: 0, y: 0 }); // reset node offset
              const updatedPoints = element.points.map((p, i) => (i % 2 === 0 ? p + dx : p + dy));
              handleChange({
                points: updatedPoints,
              });
            }
          }}
        />
      );

    case 'rect':
      return (
        <React.Fragment>
          <Rect
            id={element.id}
            x={element.x}
            y={element.y}
            width={element.width}
            height={element.height}
            fill={element.fill}
            stroke={element.stroke}
            strokeWidth={element.strokeWidth}
            cornerRadius={element.cornerRadius || 4}
            rotation={element.rotation || 0}
            shadowColor="black"
            shadowBlur={isSelected ? 10 : 2}
            shadowOpacity={isSelected ? 0.25 : 0.05}
            shadowOffsetY={2}
            draggable={!element.locked}
            onClick={handleSelect}
            onTap={handleSelect}
            onDblClick={(e) => {
              if (element.locked) return;
              const stage = e.target.getStage();
              const scale = stage?.scaleX() ?? 1;
              const pos = stage?.position() ?? { x: 0, y: 0 };
              onStartEditing(element.id, {
                x: element.x * scale + pos.x,
                y: element.y * scale + pos.y,
                width: element.width * scale,
                height: element.height * scale,
                text: element.text || '',
                fontSize: (element.fontSize || 16) * scale,
                fill: element.textColor || '#f8fafc',
              });
            }}
            onDblTap={(e) => {
              if (element.locked) return;
              const stage = e.target.getStage();
              const scale = stage?.scaleX() ?? 1;
              const pos = stage?.position() ?? { x: 0, y: 0 };
              onStartEditing(element.id, {
                x: element.x * scale + pos.x,
                y: element.y * scale + pos.y,
                width: element.width * scale,
                height: element.height * scale,
                text: element.text || '',
                fontSize: (element.fontSize || 16) * scale,
                fill: element.textColor || '#f8fafc',
              });
            }}
            onDragStart={(e) => onDragStart?.(element.id, e)}
            onDragMove={(e) => onDragMove?.(element.id, e)}
            onDragEnd={(e) => {
              if (onDragEnd) {
                onDragEnd(element.id, e);
              } else {
                handleChange({
                  x: e.target.x(),
                  y: e.target.y(),
                });
              }
            }}
            onTransformEnd={(e) => {
              const node = e.target;
              const scaleX = node.scaleX();
              const scaleY = node.scaleY();

              node.scaleX(1);
              node.scaleY(1);

              handleChange({
                x: node.x(),
                y: node.y(),
                width: Math.max(10, node.width() * scaleX),
                height: Math.max(10, node.height() * scaleY),
                rotation: node.rotation(),
              });
            }}
          />
          {element.text && !isEditing && (
            <KonvaText
              x={element.x + 8}
              y={element.y + 8}
              width={Math.max(20, element.width - 16)}
              height={Math.max(20, element.height - 16)}
              text={element.text}
              fontSize={element.fontSize || 16}
              fontFamily="Inter, sans-serif"
              fill={element.textColor || '#f8fafc'}
              align="center"
              verticalAlign="middle"
              listening={false}
            />
          )}
        </React.Fragment>
      );

    case 'circle':
      return (
        <React.Fragment>
          <Circle
            id={element.id}
            x={element.x}
            y={element.y}
            radiusX={element.radiusX}
            radiusY={element.radiusY}
            fill={element.fill}
            stroke={element.stroke}
            strokeWidth={element.strokeWidth}
            rotation={element.rotation || 0}
            shadowColor="black"
            shadowBlur={isSelected ? 10 : 2}
            shadowOpacity={isSelected ? 0.25 : 0.05}
            shadowOffsetY={2}
            draggable={!element.locked}
            onClick={handleSelect}
            onTap={handleSelect}
            onDblClick={(e) => {
              if (element.locked) return;
              const stage = e.target.getStage();
              const scale = stage?.scaleX() ?? 1;
              const pos = stage?.position() ?? { x: 0, y: 0 };
              onStartEditing(element.id, {
                x: (element.x - element.radiusX) * scale + pos.x,
                y: (element.y - element.radiusY) * scale + pos.y,
                width: element.radiusX * 2 * scale,
                height: element.radiusY * 2 * scale,
                text: element.text || '',
                fontSize: (element.fontSize || 16) * scale,
                fill: element.textColor || '#f8fafc',
              });
            }}
            onDblTap={(e) => {
              if (element.locked) return;
              const stage = e.target.getStage();
              const scale = stage?.scaleX() ?? 1;
              const pos = stage?.position() ?? { x: 0, y: 0 };
              onStartEditing(element.id, {
                x: (element.x - element.radiusX) * scale + pos.x,
                y: (element.y - element.radiusY) * scale + pos.y,
                width: element.radiusX * 2 * scale,
                height: element.radiusY * 2 * scale,
                text: element.text || '',
                fontSize: (element.fontSize || 16) * scale,
                fill: element.textColor || '#f8fafc',
              });
            }}
            onDragStart={(e) => onDragStart?.(element.id, e)}
            onDragMove={(e) => onDragMove?.(element.id, e)}
            onDragEnd={(e) => {
              if (onDragEnd) {
                onDragEnd(element.id, e);
              } else {
                handleChange({
                  x: e.target.x(),
                  y: e.target.y(),
                });
              }
            }}
            onTransformEnd={(e) => {
              const node = e.target;
              const scaleX = node.scaleX();
              const scaleY = node.scaleY();

              node.scaleX(1);
              node.scaleY(1);

              handleChange({
                x: node.x(),
                y: node.y(),
                radiusX: Math.max(5, (element.radiusX || 20) * scaleX),
                radiusY: Math.max(5, (element.radiusY || 20) * scaleY),
                rotation: node.rotation(),
              });
            }}
          />
          {element.text && !isEditing && (
            <KonvaText
              x={element.x - element.radiusX + 8}
              y={element.y - element.radiusY + 8}
              width={Math.max(20, element.radiusX * 2 - 16)}
              height={Math.max(20, element.radiusY * 2 - 16)}
              text={element.text}
              fontSize={element.fontSize || 16}
              fontFamily="Inter, sans-serif"
              fill={element.textColor || '#f8fafc'}
              align="center"
              verticalAlign="middle"
              listening={false}
            />
          )}
        </React.Fragment>
      );

    case 'arrow': {
      const displayPoints =
        element.routing === 'elbow' ? computeElbowPoints(element.points) : element.points;
      const mid = getArrowMidpoint(element.points);
      const labelWidth = Math.max(60, (element.label?.length || 0) * 8 + 18);

      return (
        <React.Fragment>
          <Arrow
            id={element.id}
            points={displayPoints}
            stroke={element.color}
            fill={element.color}
            strokeWidth={element.strokeWidth}
            pointerLength={element.pointerLength || 10}
            pointerWidth={element.pointerWidth || 10}
            hitStrokeWidth={16}
            draggable={!element.locked}
            onClick={handleSelect}
            onTap={handleSelect}
            onDblClick={(e) => {
              if (element.locked) return;
              const stage = e.target.getStage();
              const scale = stage?.scaleX() ?? 1;
              const pos = stage?.position() ?? { x: 0, y: 0 };
              onStartEditing(element.id, {
                x: (mid.x - 70) * scale + pos.x,
                y: (mid.y - 18) * scale + pos.y,
                width: 140 * scale,
                height: 36 * scale,
                text: element.label || '',
                fontSize: 13 * scale,
                fill: '#f8fafc',
              });
            }}
            onDragStart={(e) => onDragStart?.(element.id, e)}
            onDragMove={(e) => onDragMove?.(element.id, e)}
            onDragEnd={(e) => {
              if (onDragEnd) {
                onDragEnd(element.id, e);
              } else {
                const dx = e.target.x();
                const dy = e.target.y();
                e.target.position({ x: 0, y: 0 });
                const updatedPoints = element.points.map((p, i) => (i % 2 === 0 ? p + dx : p + dy));
                handleChange({
                  points: updatedPoints,
                });
              }
            }}
          />
          {element.label && !isEditing && (
            <Group x={mid.x - labelWidth / 2} y={mid.y - 12} listening={false}>
              <Rect
                width={labelWidth}
                height={24}
                cornerRadius={12}
                fill="#0f172a"
                stroke={element.color}
                strokeWidth={1.2}
              />
              <KonvaText
                width={labelWidth}
                height={24}
                text={element.label}
                fontSize={12}
                fontFamily="Inter, sans-serif"
                fill="#f8fafc"
                align="center"
                verticalAlign="middle"
              />
            </Group>
          )}
        </React.Fragment>
      );
    }

    case 'line':
      return (
        <Line
          id={element.id}
          points={element.points}
          stroke={element.color}
          strokeWidth={element.strokeWidth}
          lineCap="round"
          draggable={!element.locked}
          onClick={handleSelect}
          onTap={handleSelect}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              const dx = e.target.x();
              const dy = e.target.y();
              e.target.position({ x: 0, y: 0 });
              const updatedPoints = element.points.map((p, i) => (i % 2 === 0 ? p + dx : p + dy));
              handleChange({
                points: updatedPoints,
              });
            }
          }}
        />
      );

    case 'sticky':
      return (
        <StickyNote
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              handleChange({ x: e.target.x(), y: e.target.y() });
            }
          }}
          onStartEditing={onStartEditing}
          isEditing={isEditing}
        />
      );

    case 'text':
      return (
        <TextItem
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              handleChange({ x: e.target.x(), y: e.target.y() });
            }
          }}
          onStartEditing={onStartEditing}
          isEditing={isEditing}
        />
      );

    case 'image':
      return (
        <URLImage
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              handleChange({ x: e.target.x(), y: e.target.y() });
            }
          }}
        />
      );

    case 'frame':
      return (
        <Group
          id={element.id}
          x={element.x}
          y={element.y}
          draggable={!element.locked}
          onClick={handleSelect}
          onTap={handleSelect}
          onDragStart={(e) => onDragStart?.(element.id, e)}
          onDragMove={(e) => onDragMove?.(element.id, e)}
          onDragEnd={(e) => {
            if (onDragEnd) {
              onDragEnd(element.id, e);
            } else {
              handleChange({ x: e.target.x(), y: e.target.y() });
            }
          }}
        >
          {/* Frame Title Badge Above Boundary */}
          <Group y={-26}>
            <Rect
              width={Math.max(80, (element.title?.length || 5) * 8 + 16)}
              height={22}
              fill="#e2e8f0"
              cornerRadius={[4, 4, 0, 0]}
            />
            <KonvaText
              x={8}
              y={5}
              text={element.title || 'Frame'}
              fontSize={11}
              fontStyle="bold"
              fontFamily="Inter, sans-serif"
              fill="#334155"
            />
          </Group>

          {/* Frame Boundary Box */}
          <Rect
            width={element.width}
            height={element.height}
            fill={element.fill || 'transparent'}
            stroke={element.stroke || (isSelected ? '#6366f1' : '#94a3b8')}
            strokeWidth={element.strokeWidth || (isSelected ? 2 : 1.5)}
            dash={[6, 4]}
            cornerRadius={4}
          />
        </Group>
      );

    default:
      return null;
  }
};
