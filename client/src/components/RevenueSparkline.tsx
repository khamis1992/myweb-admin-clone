import { Sparklines, SparklinesLine, SparklinesSpots } from 'react-sparklines';

interface RevenueSparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
}

export function RevenueSparkline({ 
  data, 
  color = '#10b981', 
  width = 100, 
  height = 30 
}: RevenueSparklineProps) {
  return (
    <Sparklines data={data} width={width} height={height} margin={2}>
      <SparklinesLine color={color} style={{ strokeWidth: 2, fill: 'none' }} />
      <SparklinesSpots 
        size={2}
        style={{ fill: color }}
      />
    </Sparklines>
  );
}
