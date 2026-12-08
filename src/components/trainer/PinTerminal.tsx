import React, { useEffect, useRef } from 'react';
import { ConnectionPoint, LogicValue } from '../../types/circuit';
import { getPointKey } from '../../simulation/engine';

interface PinTerminalProps {
  point: ConnectionPoint;
  label?: string;
  subLabel?: string;
  signalState?: LogicValue;
  isConnected?: boolean;
  isConnectingSource?: boolean;
  onSelect: (point: ConnectionPoint) => void;
  registerCoord?: (key: string, x: number, y: number) => void;
  unregisterCoord?: (key: string) => void;
  terminalColor?: 'red' | 'black' | 'blue' | 'yellow' | 'green' | 'default';
  size?: 'sm' | 'md' | 'lg';
  tooltip?: string;
  inverted?: boolean;
}

export const PinTerminal: React.FC<PinTerminalProps> = ({
  point,
  label,
  subLabel,
  signalState,
  isConnected = false,
  isConnectingSource = false,
  onSelect,
  registerCoord,
  unregisterCoord,
  terminalColor = 'default',
  size = 'md',
  tooltip,
  inverted = false
}) => {
  const terminalRef = useRef<HTMLButtonElement>(null);
  const pointKey = getPointKey(point);

  // Update coordinate in the global wiring registry whenever component mounts or window resizes
  useEffect(() => {
    const updatePosition = () => {
      if (terminalRef.current && registerCoord) {
        const rect = terminalRef.current.getBoundingClientRect();
        // Get center of the socket hole
        registerCoord(pointKey, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      if (unregisterCoord) {
        unregisterCoord(pointKey);
      }
    };
  }, [pointKey, registerCoord, unregisterCoord]);

  const sizeClasses = {
    sm: 'w-5 h-5 text-[9px]',
    md: 'w-6 h-6 text-[10px]',
    lg: 'w-7 h-7 text-xs'
  }[size];

  const colorBorderClasses = {
    red: 'border-red-500/80 bg-red-950/60 text-red-300',
    black: 'border-slate-700 bg-slate-900 text-slate-300',
    blue: 'border-blue-500/80 bg-blue-950/60 text-blue-300',
    yellow: 'border-yellow-500/80 bg-yellow-950/60 text-yellow-300',
    green: 'border-emerald-500/80 bg-emerald-950/60 text-emerald-300',
    default: 'border-slate-600 bg-slate-900 text-slate-200'
  }[terminalColor];

  return (
    <div className="flex flex-col items-center justify-center m-0.5 group relative select-none">
      {label && (
        <span className={`font-mono text-[9px] font-semibold text-slate-400 leading-none mb-0.5 ${inverted ? 'overline' : ''}`}>
          {label}
        </span>
      )}

      <button
        ref={terminalRef}
        type="button"
        title={tooltip || label || pointKey}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(point);
        }}
        className={`
          pin-socket rounded-full flex items-center justify-center relative cursor-pointer
          ${sizeClasses}
          ${colorBorderClasses}
          ${isConnected ? 'pin-connected ring-1 ring-yellow-400/60' : ''}
          ${isConnectingSource ? 'pin-active-source ring-2 ring-red-500 animate-pulse' : ''}
          hover:scale-110 active:scale-95 transition-transform duration-100
        `}
      >
        {/* Realistic metal contact ring & dark center socket */}
        <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-700/80 flex items-center justify-center shadow-inner">
          <div className="w-1 h-1 rounded-full bg-amber-400/40"></div>
        </div>

        {/* Signal state indicator dot if connected */}
        {isConnected && signalState !== undefined && (
          <span
            className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-black/80 ${
              signalState === '1'
                ? 'bg-red-500 shadow-[0_0_6px_#ef4444]'
                : signalState === '0'
                ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]'
                : signalState === 'X'
                ? 'bg-amber-500 shadow-[0_0_6px_#f59e0b]'
                : 'bg-slate-600'
            }`}
          />
        )}
      </button>

      {subLabel && (
        <span className="font-mono text-[8px] text-slate-500 mt-0.5 leading-none">
          {subLabel}
        </span>
      )}
    </div>
  );
};
