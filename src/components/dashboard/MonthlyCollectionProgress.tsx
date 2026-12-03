import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material';

interface MonthlyCollectionProgressProps {
  collectedLabel: string;
  expectedLabel: string;
  percentage: number;
}

const MonthlyCollectionProgress = ({
  collectedLabel,
  expectedLabel,
  percentage,
}: MonthlyCollectionProgressProps) => (
  <Paper variant="outlined" sx={{ p: 2, borderRadius: 1, borderColor: '#e1e7e4' }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
      <Typography variant="body2" fontWeight={700}>Monthly collection</Typography>
      <Typography variant="caption" color="text.secondary">Expected {expectedLabel}</Typography>
    </Stack>
    <LinearProgress
      variant="determinate"
      value={percentage}
      sx={{
        height: 7,
        borderRadius: 5,
        bgcolor: '#f0c1b6',
        '& .MuiLinearProgress-bar': { borderRadius: 5, bgcolor: '#147967' },
      }}
    />
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75 }}>
      <Typography variant="caption" color="text.secondary">{collectedLabel} collected</Typography>
      <Typography variant="caption" color="text.secondary">{percentage}%</Typography>
    </Box>
  </Paper>
);

export default MonthlyCollectionProgress;