import { Paper, Typography } from '@mui/material';

interface DashboardMetricCardProps {
  label: string;
  value: string;
  detail: string;
  tone?: 'default' | 'alert';
}

const DashboardMetricCard = ({ label, value, detail, tone = 'default' }: DashboardMetricCardProps) => (
  <Paper
    variant="outlined"
    sx={{
      height: '100%',
      minHeight: 116,
      p: 2,
      borderRadius: 1,
      borderColor: tone === 'alert' ? '#f0d4ce' : '#e1e7e4',
      bgcolor: '#fff',
    }}
  >
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography
      sx={{ mt: 0.75, fontSize: 25, lineHeight: 1.2, fontWeight: 700, color: tone === 'alert' ? '#bd5649' : '#193d36' }}
    >
      {value}
    </Typography>
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
      {detail}
    </Typography>
  </Paper>
);

export default DashboardMetricCard;