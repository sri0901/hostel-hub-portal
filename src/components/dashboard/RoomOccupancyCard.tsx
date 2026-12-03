import { ArrowForward as ArrowForwardIcon } from '@mui/icons-material';
import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Resident, Room } from '@/types';

interface RoomOccupancyCardProps {
  room: Room;
  residents: Resident[];
  outstandingLabel: string;
}

const RoomOccupancyCard = ({ room, residents, outstandingLabel }: RoomOccupancyCardProps) => {
  const availableBeds = Math.max(room.capacity - room.occupancy, 0);
  const statusLabel = room.status === 'maintenance'
    ? 'Maintenance'
    : availableBeds > 0 ? `${availableBeds} vacant ${availableBeds === 1 ? 'bed' : 'beds'}` : 'Full';
  const statusColor = room.status === 'maintenance' ? 'warning' : availableBeds > 0 ? 'success' : 'default';

  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 1, borderColor: '#e1e7e4', boxShadow: 'none' }}>
      <CardActionArea component={RouterLink} to="/modules/rooms" sx={{ height: '100%' }}>
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>Room {room.roomNumber}</Typography>
              <Typography variant="caption" color="text.secondary">
                Floor {room.floor} · {room.occupancy} / {room.capacity} beds occupied
              </Typography>
            </Box>
            <Chip size="small" color={statusColor} label={statusLabel} />
          </Stack>

          <Box sx={{ my: 1.5, borderTop: '1px solid #edf0ee' }} />
          <Typography variant="caption" color="text.secondary">Currently checked in</Typography>
          <Typography
            variant="body2"
            sx={{ minHeight: 40, mt: 0.5, color: residents.length ? '#293d38' : 'text.secondary' }}
          >
            {residents.length ? residents.map((resident) => resident.fullName).join(', ') : 'No residents assigned'}
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
            <Typography variant="body2" fontWeight={700} color={outstandingLabel === 'All rent paid' ? 'success.main' : 'error.main'}>
              {outstandingLabel}
            </Typography>
            <ArrowForwardIcon sx={{ fontSize: 18, color: '#147967' }} />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default RoomOccupancyCard;