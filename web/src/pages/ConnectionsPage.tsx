import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Typography, Button, Card, CardContent, CardActions,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, CircularProgress, Chip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import HubIcon from '@mui/icons-material/Hub'
import { useAuth } from '../hooks/useAuth'
import { useConnections } from '../hooks/useConnections'
import { createConnection, updateConnection, deleteConnection } from '../services/connectionService'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Connection } from '../types'

const CONNECTION_NAME_MAX = 60

export const ConnectionsPage = () => {
  const { user } = useAuth()
  const { connections, loading } = useConnections(user?.uid)
  const navigate = useNavigate()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Connection | null>(null)
  const [name, setName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Connection | null>(null)
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setEditTarget(null); setName(''); setDialogOpen(true) }
  const openEdit = (c: Connection) => { setEditTarget(c); setName(c.name); setDialogOpen(true) }
  const closeDialog = () => setDialogOpen(false)

  const handleSave = async () => {
    if (!name.trim() || !user) return
    setSaving(true)
    const safeName = name.trim().slice(0, CONNECTION_NAME_MAX)
    if (editTarget) {
      await updateConnection(editTarget.id, safeName)
    } else {
      await createConnection(user.uid, safeName)
    }
    setSaving(false)
    closeDialog()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteConnection(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <Box>
      <Box className="flex items-start justify-between gap-3 mb-6 sm:items-center">
        <Box>
          <Typography variant="h5" className="font-bold">Conexões</Typography>
          <Typography variant="body2" color="text.secondary">
            Gerencie suas conexões de disparo
          </Typography>
        </Box>
        <Tooltip title="Cria uma nova conexão para organizar contatos e mensagens">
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
              Nova Conexão
            </Button>
        </Tooltip>
      </Box>

      {loading ? (
        <Box className="flex justify-center py-16"><CircularProgress /></Box>
      ) : connections.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-20" sx={{ color: "text.disabled" }}>
          <HubIcon sx={{ fontSize: 56 }} className="mb-4" />
          <Typography variant="h6">Nenhuma conexão ainda</Typography>
          <Typography variant="body2" className="mt-1">
            Crie sua primeira conexão para começar
          </Typography>
          <Tooltip title="Comece criando sua primeira conexão">
            <Button variant="outlined" startIcon={<AddIcon />} onClick={openCreate} className="mt-4">
              Criar Conexão
            </Button>
          </Tooltip>
        </Box>
      ) : (
        <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {connections.map((c) => (
            <Tooltip key={c.id} title="Clique para abrir os contatos desta conexão" placement="top">
            <Card
              key={c.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/connections/${c.id}/contacts`)}
            >
              <CardContent>
                <Box className="flex items-center gap-2">
                  <HubIcon color="primary" />
                  <Typography variant="h6" className="font-semibold">{c.name}</Typography>
                </Box>
                <Chip label="Ativa" size="small" color="success" className="mt-2" />
              </CardContent>
              <CardActions onClick={(e) => e.stopPropagation()}>
                <Tooltip title="Editar">
                  <IconButton size="small" onClick={() => openEdit(c)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Deletar">
                  <IconButton size="small" color="error" onClick={() => setDeleteTarget(c)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
            </Tooltip>
          ))}
        </Box>
      )}

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle sx={{ pb: 1 }}>{editTarget ? 'Editar Conexão' : 'Nova Conexão'}</DialogTitle>
         <DialogContent sx={{ pt: 3 }}>
          <Tooltip title="Nome usado para identificar esta conexão" placement="top-start">
          <TextField
            autoFocus
            label="Nome da conexão"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            fullWidth
            variant="outlined"
            size="small"
            sx={{ mt: 1 }}
            inputProps={{ maxLength: CONNECTION_NAME_MAX }}
            helperText={`${name.length}/${CONNECTION_NAME_MAX}`}
          />
          </Tooltip>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Tooltip title="Fecha sem salvar alterações">
            <Button onClick={closeDialog}>Cancelar</Button>
          </Tooltip>
          <Tooltip title="Salva os dados da conexão">
            <span>
              <Button
                onClick={handleSave}
                variant="contained"
                disabled={!name.trim() || saving}
              >
                {saving ? <CircularProgress size={20} /> : 'Salvar'}
              </Button>
            </span>
          </Tooltip>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Deletar Conexão"
        description={`Tem certeza que deseja deletar a conexão "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  )
}
