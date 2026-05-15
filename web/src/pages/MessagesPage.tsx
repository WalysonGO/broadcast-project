import { useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import {
  Box, Typography, Button, Card, CardContent, CardActions,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, CircularProgress, Chip, ToggleButtonGroup,
  ToggleButton, FormControl, InputLabel, Select, MenuItem,
  OutlinedInput, Checkbox, ListItemText,
} from '@mui/material'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/pt-br'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import SendIcon from '@mui/icons-material/Send'
import ScheduleIcon from '@mui/icons-material/Schedule'
import { useAuth } from '../hooks/useAuth'
import { useMessages } from '../hooks/useMessages'
import { useContacts } from '../hooks/useContacts'
import { useConnections } from '../hooks/useConnections'
import { createMessage, updateMessage, deleteMessage } from '../services/messageService'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Message, MessageFilter } from '../types'

const MESSAGE_TEXT_MAX = 500

export const MessagesPage = () => {
  const { connectionId } = useParams<{ connectionId: string }>()
  const { user } = useAuth()
  const { messages, loading } = useMessages(user?.uid, connectionId)
  const { contacts } = useContacts(user?.uid, connectionId)
  const { connections } = useConnections(user?.uid)

  const connectionName = connections.find((c) => c.id === connectionId)?.name

  const [filter, setFilter] = useState<MessageFilter>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Message | null>(null)
  const [text, setText] = useState('')
  const [scheduledAt, setScheduledAt] = useState<Dayjs>(dayjs().add(1, 'hour'))
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([])
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null)
  const [saving, setSaving] = useState(false)

  const filteredMessages = useMemo(() => {
    if (filter === 'all') return messages
    return messages.filter((m) => m.status === filter)
  }, [messages, filter])

  const openCreate = () => {
    setEditTarget(null)
    setText('')
    setScheduledAt(dayjs().add(1, 'hour'))
    setSelectedContactIds([])
    setDialogOpen(true)
  }

  const openEdit = (m: Message) => {
    setEditTarget(m)
    setText(m.text)
    setScheduledAt(dayjs(m.scheduledAt.toDate()))
    setSelectedContactIds(m.targetContactIds)
    setDialogOpen(true)
  }

  const closeDialog = () => setDialogOpen(false)

  const handleSave = async () => {
    if (!text.trim() || !scheduledAt || selectedContactIds.length === 0 || !user || !connectionId) return
    setSaving(true)
    const safeText = text.trim().slice(0, MESSAGE_TEXT_MAX)
    if (editTarget) {
      await updateMessage(editTarget.id, safeText, scheduledAt.toDate(), selectedContactIds)
    } else {
      await createMessage(user.uid, connectionId, safeText, scheduledAt.toDate(), selectedContactIds)
    }
    setSaving(false)
    closeDialog()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteMessage(deleteTarget.id)
    setDeleteTarget(null)
  }

  const getContactNames = (ids: string[]) =>
    ids
      .map((id) => contacts.find((c) => c.id === id)?.name)
      .filter(Boolean)
      .join(', ')

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
      <Box>
        <Box className="flex items-start justify-between gap-3 mb-6 sm:items-center">
          <Box>
            <Typography variant="h5" className="font-bold">Mensagens</Typography>
            <Typography variant="body2" color="text.secondary">
              Conexão: <strong>{connectionName}</strong>
            </Typography>
          </Box>
          <Tooltip title="Cria uma mensagem e permite escolher contatos específicos">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
              size="small"
              sx={{
                minWidth: { xs: 110, sm: 150 },
                px: { xs: 1.5, sm: 2 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
              }}
            >
              Nova Mensagem
            </Button>
          </Tooltip>
        </Box>

        <Tooltip title="Filtre as mensagens por status" placement="top-start">
          <ToggleButtonGroup
            value={filter}
            exclusive
            onChange={(_, v) => v && setFilter(v)}
            size="small"
            className="mb-6"
          >
            <ToggleButton value="all">Todas</ToggleButton>
            <ToggleButton value="scheduled">Agendadas</ToggleButton>
            <ToggleButton value="sent">Enviadas</ToggleButton>
          </ToggleButtonGroup>
        </Tooltip>

        {loading ? (
          <Box className="flex justify-center py-16"><CircularProgress /></Box>
        ) : filteredMessages.length === 0 ? (
          <Box className="flex flex-col items-center justify-center py-20" sx={{ color: "text.disabled" }}>
            <SendIcon sx={{ fontSize: 56 }} className="mb-4" />
            <Typography variant="h6">Nenhuma mensagem encontrada</Typography>
            <Typography variant="body2" className="mt-1">
              {filter !== 'all' ? 'Tente mudar o filtro' : 'Crie sua primeira mensagem'}
            </Typography>
          </Box>
        ) : (
          <Box className="flex flex-col gap-4">
            {filteredMessages.map((m) => (
              <Card key={m.id} className="hover:shadow-md transition-shadow">
                <CardContent>
                  <Box className="flex items-start justify-between gap-2">
                    <Typography variant="body1" className="flex-1">{m.text}</Typography>
                    <Chip
                      icon={m.status === 'scheduled' ? <ScheduleIcon /> : <SendIcon />}
                      label={m.status === 'scheduled' ? 'Agendada' : 'Enviada'}
                      color={m.status === 'scheduled' ? 'warning' : 'success'}
                      size="small"
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary" className="block mt-2">
 {dayjs(m.scheduledAt.toDate()).format('DD/MM/YYYY HH:mm')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" className="block">
 {getContactNames(m.targetContactIds) || 'Sem contatos'}
                  </Typography>
                </CardContent>
                {m.status === 'scheduled' && (
                  <CardActions>
                    <Tooltip title="Editar">
                      <IconButton size="small" onClick={() => openEdit(m)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Deletar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(m)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                )}
              </Card>
            ))}
          </Box>
        )}

        <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
          <DialogTitle sx={{ pb: 1 }}>{editTarget ? 'Editar Mensagem' : 'Nova Mensagem'}</DialogTitle>
           <DialogContent sx={{ pt: 3 }}>
             <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Tooltip title="Conteúdo que será enviado aos contatos selecionados" placement="top-start">
              <TextField
                autoFocus
                label="Texto da mensagem"
                value={text}
                onChange={(e) => setText(e.target.value)}
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                margin="normal"
                sx={{ mt: 1 }}
                inputProps={{ maxLength: MESSAGE_TEXT_MAX }}
                helperText={`${text.length}/${MESSAGE_TEXT_MAX}`}
              />
              </Tooltip>

              <Tooltip title="Escolha um ou mais contatos para esta mensagem" placement="top-start">
              <FormControl fullWidth variant="outlined">
                <InputLabel>Contatos</InputLabel>
                <Select
                  multiple
                  value={selectedContactIds}
                  onChange={(e) => setSelectedContactIds(e.target.value as string[])}
                  input={<OutlinedInput label="Contatos" />}
                  renderValue={(selected) => getContactNames(selected)}
                >
                  {contacts.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      <Checkbox checked={selectedContactIds.includes(c.id)} />
                      <ListItemText primary={c.name} secondary={c.phone} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              </Tooltip>

              <Tooltip title="Defina data e horário do envio automático" placement="top-start">
                <DateTimePicker
                  label="Agendar para"
                  value={scheduledAt}
                  onChange={(v) => v && setScheduledAt(v)}
                  minDateTime={dayjs()}
                  format="DD/MM/YYYY HH:mm"
                  slotProps={{
                    textField: { fullWidth: true, variant: 'outlined' }
                  }}
                />
              </Tooltip>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Tooltip title="Fecha sem salvar alterações">
              <Button onClick={closeDialog}>Cancelar</Button>
            </Tooltip>
            <Tooltip title="Salva a mensagem com agendamento e contatos selecionados">
              <span>
                <Button
                  onClick={handleSave}
                  variant="contained"
                  disabled={
                    !text.trim() || selectedContactIds.length === 0 || saving
                  }
                >
                  {saving ? <CircularProgress size={20} /> : 'Salvar'}
                </Button>
              </span>
            </Tooltip>
          </DialogActions>
        </Dialog>

        <ConfirmDialog
          open={!!deleteTarget}
          title="Deletar Mensagem"
          description="Tem certeza que deseja deletar esta mensagem agendada?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </Box>
    </LocalizationProvider>
  )
}
