import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import AlertDialog from '@/components/AlertDialog';
import ElevatedButton from '@/components/ElevatedButton';

interface AudiencePollProps {
  open: boolean;
  onClose: () => void;
  op1?: number;
  op2?: number;
  op3?: number;
  op4?: number;
}

const GRADIENT_ID = 'audience-poll-rod';

// "Audience" lifeline dialog: fl_chart BarChart (maxY 100, bars spaced around, value always shown
// above each bar in white bold, A–D titles in #7589a2 bold 14 with a 20px margin, no left titles or border).
// The chart has no intrinsic size, so the dialog is 280px wide and as tall as the screen allows.
export function AudiencePoll({ open, onClose, op1, op2, op3, op4 }: AudiencePollProps) {
  const data = [
    { title: 'A', y: (op1 ?? 0) * 1.0 },
    { title: 'B', y: (op2 ?? 0) * 1.0 },
    { title: 'C', y: (op3 ?? 0) * 1.0 },
    { title: 'D', y: (op4 ?? 0) * 1.0 },
  ];

  return (
    <AlertDialog
      open={open}
      onDismiss={onClose}
      backgroundColor="#001718"
      width={280}
      fillHeight
      title="Audience"
      content={
        <div className="min-h-0 flex-1" role="img" aria-label={data.map((d) => `${d.title}: ${Math.round(d.y)}`).join(', ')}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barCategoryGap="0%">
              <defs>
                {/* BarChartRodData colors: [lightBlueAccent, greenAccent], left-to-right gradient. */}
                <linearGradient id={GRADIENT_ID} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#40C4FF" />
                  <stop offset="100%" stopColor="#69F0AE" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#607D8B" strokeWidth={0.4} strokeDasharray="8 4" />
              <YAxis hide domain={[0, 100]} />
              <XAxis
                dataKey="title"
                axisLine={false}
                tickLine={false}
                tickMargin={20}
                height={42}
                tick={{ fill: '#7589a2', fontWeight: 'bold', fontSize: 14 }}
              />
              <Bar dataKey="y" barSize={8} radius={4} fill={`url(#${GRADIENT_ID})`} isAnimationActive={false}>
                <LabelList
                  dataKey="y"
                  position="top"
                  offset={8}
                  fill="#FFFFFF"
                  fontWeight="bold"
                  formatter={(v) => Math.round(Number(v)).toString()}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      // ElevatedButton(onPressed: () => Get.back()): closes this dialog (the route on top).
      actions={<ElevatedButton onClick={onClose}>Close</ElevatedButton>}
    />
  );
}

export default AudiencePoll;
