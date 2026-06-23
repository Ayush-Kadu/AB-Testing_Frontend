import React, { useRef, useState } from 'react'

const defaultOptions = [
    'Option 1', 'Option 2', 'Option 3', 'Option 4',
    'Option 5', 'Option 6', 'Option 7', 'Option 8',
]

export interface SpinWheelProps {
    options?: string[];
    style?: React.CSSProperties;
}

const COLORS = ['#facc15', '#3b82f6'];

const SpinWheel: React.FC<SpinWheelProps> = ({ options = defaultOptions, style }) => {
    const [spinning, setSpinning] = useState(false)
    const [selected, setSelected] = useState<number | null>(null)
    const wheelRef = useRef<SVGSVGElement>(null)

    const anglePerSlice = 360 / options.length;

    const spin = () => {
        setSpinning(true)
        setSelected(null);

        if (wheelRef.current) {
            wheelRef.current.style.transition = '';
            wheelRef.current.style.transform = 'rotate(0deg)';
        }
        const winner = Math.floor(Math.random() * options.length);

        // Calculate the angle so that the pointer lands at the center of the winner slice
        const rotateTo = 360 * 5 - (winner * anglePerSlice + anglePerSlice / 2);

        setTimeout(() => {
            if (wheelRef.current) {
                wheelRef.current.style.transition = 'transform 2.5s cubic-bezier(.17,.67,.83,.67)';
                wheelRef.current.style.transform = `rotate(${rotateTo}deg)`;
            }
        }, 50);

        setTimeout(() => {
            setSpinning(false);
            setSelected(winner);
            if (wheelRef.current) {
                wheelRef.current.style.transition = '';
                wheelRef.current.style.transform = `rotate(${- (winner * anglePerSlice + anglePerSlice / 2)}deg)`;
            }
        }, 2600);
    }

    return (
        <div style={{
            ...style, display: 'flex', flexDirection: 'column', alignItems: "center"
        }}>
            <div style={{ position: 'relative', width: 220, height: 220 }}>
                {/* Pointer */}
                <div style={{
                    position: 'absolute',
                    top:-5,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2
                }}>
                    <svg width={30} height={30}>
                        <polygon points="5,5 25,5 15,40" fill="#ef4444" />
                    </svg>
                </div>
                <svg
                    ref={wheelRef}
                    width={220}
                    height={220}
                    viewBox='0 0 220 220'
                    style={{ borderRadius: '50%', background: '#fff', boxShadow: '0 0 8px #002', zIndex: 1, transformOrigin: 'center' }}
                >
                    {options.map((opt, i) => {
                        const startAngle = anglePerSlice * i - 90;
                        const endAngle = startAngle + anglePerSlice;
                        const largeArc = anglePerSlice > 180 ? 1 : 0;
                        const x1 = 110 + 100 * Math.cos((startAngle) * Math.PI / 180);
                        const y1 = 110 + 100 * Math.sin((startAngle) * Math.PI / 180);
                        const x2 = 110 + 100 * Math.cos((endAngle) * Math.PI / 180);
                        const y2 = 110 + 100 * Math.sin((endAngle) * Math.PI / 180);
                        return (
                            <path
                                key={i}
                                d={`M110,110 L${x1},${y1} A100,100 0 ${largeArc} 1 ${x2},${y2} Z`}
                                fill={COLORS[i % COLORS.length]}
                                stroke='#fff'
                                strokeWidth={2}
                            />
                        );
                    })}
                    {options.map((opt, i) => {
                        const angle = (anglePerSlice * i + anglePerSlice / 2 - 90) * Math.PI / 180;
                        const x = 110 + 70 * Math.cos(angle);
                        const y = 110 + 70 * Math.sin(angle);
                        return (
                            <text
                                key={opt}
                                x={x}
                                y={y}
                                textAnchor='middle'
                                alignmentBaseline='middle'
                                fontSize={14}
                                fill='#222'
                                fontWeight='bold'
                                style={{ userSelect: 'none' }}
                            >
                                {opt}
                            </text>
                        );
                    })}
                </svg>
            </div>
            <button
                style={{
                    marginTop: 16,
                    padding: '8px 24px',
                    borderRadius: '8px',
                    background: '#22c55e',
                    color: '#fff',
                    border: 'none',
                    cursor: spinning ? 'not-allowed' : 'pointer',
                    fontSize: '16px'
                }}
                disabled={spinning}
                onClick={spin}
            >
                {spinning ? 'Spinning...' : 'Start'}
            </button>
            {selected !== null && (
                <div style={{ marginTop: 12, fontWeight: 'bold', color: '#ef4444' }}>
                    winner: {options[selected]}
                </div>
            )}
        </div>
    )
}

export default SpinWheel