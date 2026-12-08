import React, { useState, useEffect } from 'react';
import { ConnectionPoint, LogicValue, Wire } from '../../types/circuit';
import { generateCatenaryWirePath, getTerminalDisplayName, PointCoord } from '../../simulation/wiring';
import { getPointKey } from '../../simulation/engine';

interface WiringOverlayProps {
  wires: Wire[];
  wireStates: Record<string, LogicValue>;
  selectedWireId: string | null;
  onSelectWire: (wireId: string | null) => void;
  onDeleteWire: (wireId: string) => void;
  connectingSource: ConnectionPoint | null;
  onCancelConnecting: () => void;
  coordsMap: Map<string, PointCoord>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  activeWireColor: string;
  showSignalGlow?: boolean;
}

export const WiringOverlay: React.FC<WiringOverlayProps> = ({
  wires,
  wireStates,
  selectedWireId,
  onSelectWire,
  onDeleteWire,
  connectingSource,
  onCancelConnecting,
  coordsMap,
  containerRef,
  activeWireColor,
  showSignalGlow = true
}) => {
  const [mousePos, setMousePos] = useState<PointCoord | null>(null);
  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);

  // Track mouse coordinates relative to trainer kit container
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancelConnecting();
        onSelectWire(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWireId) {
        onDeleteWire(selectedWireId);
        onSelectWire(null);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [connectingSource, selectedWireId, onCancelConnecting, onDeleteWire, onSelectWire, containerRef]);

  // Convert absolute screen coords to container relative coords
  const getRelativeCoord = (key: string): PointCoord | null => {
    const abs = coordsMap.get(key);
    if (!abs || !containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: abs.x - rect.left,
      y: abs.y - rect.top
    };
  };

  const connectingSourceCoord = connectingSource 
    ? getRelativeCoord(getPointKey(connectingSource)) 
    : null;

  return (
    <svg 
      className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible"
      style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' }}
    >
      <defs>
        {/* Glow filters for HIGH and active signals */}
        <filter id="glow-high" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="wire-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Render all established wires */}
      {wires.map((wire) => {
        const fromCoord = getRelativeCoord(getPointKey(wire.from));
        const toCoord = getRelativeCoord(getPointKey(wire.to));

        if (!fromCoord || !toCoord) return null;

        const pathData = generateCatenaryWirePath(fromCoord, toCoord);
        const isSelected = selectedWireId === wire.id;
        const isHovered = hoveredWireId === wire.id;
        const state = wireStates[wire.id] ?? 'Z';
        const isHighSignal = state === '1' && showSignalGlow;

        return (
          <g key={wire.id} className="pointer-events-auto cursor-pointer">
            {/* Thick invisible stroke for easy clicking/hovering */}
            <path
              d={pathData}
              fill="none"
              stroke="transparent"
              strokeWidth={16}
              onMouseEnter={() => setHoveredWireId(wire.id)}
              onMouseLeave={() => setHoveredWireId(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectWire(isSelected ? null : wire.id);
              }}
            />

            {/* Wire outer shadow / insulation casing */}
            <path
              d={pathData}
              fill="none"
              stroke="#0f172a"
              strokeWidth={isSelected ? 6 : 4.5}
              strokeLinecap="round"
              opacity={0.8}
            />

            {/* Main wire colored body */}
            <path
              d={pathData}
              fill="none"
              stroke={wire.color}
              strokeWidth={isSelected ? 4 : 3}
              strokeLinecap="round"
              filter={isHighSignal ? 'url(#glow-high)' : undefined}
              className={`transition-all duration-150 ${isHovered ? 'brightness-125' : ''}`}
            />

            {/* Selected ring / pulsing highlight */}
            {isSelected && (
              <path
                d={pathData}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                className="animate-pulse"
              />
            )}

            {/* Banana plug terminals at both ends */}
            <circle cx={fromCoord.x} cy={fromCoord.y} r={4.5} fill="#0f172a" stroke={wire.color} strokeWidth={2} />
            <circle cx={toCoord.x} cy={toCoord.y} r={4.5} fill="#0f172a" stroke={wire.color} strokeWidth={2} />

            {/* Wire hover tooltip showing source, destination, and signal state */}
            {isHovered && mousePos && (
              <g transform={`translate(${mousePos.x + 12}, ${mousePos.y - 12})`}>
                <rect
                  x="0"
                  y="0"
                  width="180"
                  height="46"
                  rx="6"
                  fill="#090d16"
                  stroke="#38bdf8"
                  strokeWidth="1"
                  filter="url(#wire-shadow)"
                />
                <text x="8" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                  {getTerminalDisplayName(wire.from)}
                </text>
                <text x="8" y="27" fill="#64748b" fontSize="8" fontFamily="monospace">
                  ➔ {getTerminalDisplayName(wire.to)}
                </text>
                <text x="8" y="39" fill={state === '1' ? '#ef4444' : state === '0' ? '#10b981' : '#94a3b8'} fontSize="9" fontWeight="bold" fontFamily="monospace">
                  STATE: {state === '1' ? 'HIGH (1)' : state === '0' ? 'LOW (0)' : state === 'X' ? 'CONFLICT (X)' : 'FLOATING (Z)'}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Floating active wire following mouse cursor during connection */}
      {connectingSource && connectingSourceCoord && mousePos && (
        <g className="pointer-events-none">
          <path
            d={generateCatenaryWirePath(connectingSourceCoord, mousePos, 0.25)}
            fill="none"
            stroke={activeWireColor}
            strokeWidth={3}
            strokeDasharray="6 4"
            strokeLinecap="round"
            className="animate-pulse"
          />
          <circle 
            cx={connectingSourceCoord.x} 
            cy={connectingSourceCoord.y} 
            r={5} 
            fill="#ef4444" 
            stroke="#ffffff" 
            strokeWidth={1.5} 
          />
          <circle 
            cx={mousePos.x} 
            cy={mousePos.y} 
            r={4} 
            fill={activeWireColor} 
            stroke="#ffffff" 
            strokeWidth={1} 
          />
        </g>
      )}
    </svg>
  );
};
