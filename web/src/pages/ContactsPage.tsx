import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Box, Typography, Button, Card, CardContent, CardActions,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, CircularProgress, Avatar, Snackbar, Alert,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import PeopleIcon from '@mui/icons-material/People'
import { useAuth } from '../hooks/useAuth'
import { useContacts } from '../hooks/useContacts'
import { useConnections } from '../hooks/useConnections'
import { createContact, updateContact, deleteContact } from '../services/contactService'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Contact } from '../types'
import { phoneMask, unformatPhone } from '../utils/phoneMask'

const CONTACT_NAME_MAX = 80
const CONTACT_PHONE_MAX = 11

export const ContactsPage = () => {
  const { connectionId } = useParams<{ connectionId: string }>()
  const { user } = useAuth()
  const { contacts, loading } = useContacts(user?.uid, connectionId)
  const { connections } = useConnections(user?.uid)

  const connectionName = connections.find((c) => c.id === connectionId)?.name

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Contact | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null)
  const [saving, setSaving] = useState(false)
  const [copiedOpen, setCopiedOpen] = useState(false)

  const openCreate = () => { setEditTarget(null); setName(''); setPhone(''); setDialogOpen(true) }
  const openEdit = (c: Contact) => { setEditTarget(c); setName(c.name); setPhone(phoneMask(c.phone)); setDialogOpen(true) }
  const closeDialog = () => setDialogOpen(false)

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || !user || !connectionId) return
    setSaving(true)
    const safeName = name.trim().slice(0, CONTACT_NAME_MAX)
    const cleanPhone = unformatPhone(phone).slice(0, CONTACT_PHONE_MAX)
    if (editTarget) {
      await updateContact(editTarget.id, safeName, cleanPhone)
    } else {
      await createContact(user.uid, connectionId, safeName, cleanPhone)
    }
    setSaving(false)
    closeDialog()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteContact(deleteTarget.id)
    setDeleteTarget(null)
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = phoneMask(unformatPhone(e.target.value).slice(0, CONTACT_PHONE_MAX))
    setPhone(formatted)
  }

  const handleCopyPhone = async (rawPhone: string) => {
    await navigator.clipboard.writeText(phoneMask(rawPhone))
    setCopiedOpen(true)
  }

  return (
    <Box>
      <Box className="flex items-start justify-between gap-3 mb-6 sm:items-center">
        <Box>
          <Typography variant="h5" className="font-bold">Contatos</Typography>
          <Typography variant="body2" color="text.secondary">
            Conexão: <strong>{connectionName}</strong>
          </Typography>
        </Box>
        <Tooltip title="Adiciona um contato para receber mensagens">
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
            Novo Contato
          </Button>
        </Tooltip>
      </Box>

      {loading ? (
        <Box className="flex justify-center py-16"><CircularProgress /></Box>
      ) : contacts.length === 0 ? (
        <Box className="flex flex-col items-center justify-center py-20" sx={{ color: "text.disabled" }}>
          <PeopleIcon sx={{ fontSize: 56 }} className="mb-4" />
          <Typography variant="h6">Nenhum contato ainda</Typography>
          <Typography variant="body2" className="mt-1">
            Adicione contatos para poder enviar mensagens
          </Typography>
          <Tooltip title="Crie o primeiro contato desta conexão">
            <Button variant="outlined" startIcon={<AddIcon />} onClick={openCreate} className="mt-4">
              Adicionar Contato
            </Button>
          </Tooltip>
        </Box>
      ) : (
        <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((c) => (
            <Tooltip key={c.id} title="Contato disponível para seleção nas mensagens" placement="top">
            <Card key={c.id} className="hover:shadow-md transition-shadow">
              <CardContent className="flex items-center gap-3">
                <Avatar>{c.name.charAt(0).toUpperCase()}</Avatar>
                <Box>
                  <Typography variant="subtitle1" className="font-semibold">{c.name}</Typography>
                  <Box className="flex items-center gap-1">
                    <Typography variant="body2" color="text.secondary">{phoneMask(c.phone)}</Typography>
                    <Tooltip title="Copiar telefone">
                      <IconButton size="small" onClick={() => handleCopyPhone(c.phone)}>
                        <ContentCopyIcon fontSize="inherit" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </CardContent>
              <CardActions>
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
        <DialogTitle sx={{ pb: 1 }}>{editTarget ? 'Editar Contato' : 'Novo Contato'}</DialogTitle>
         <DialogContent sx={{ pt: 3 }}>
           <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <Tooltip title="Nome exibido na lista de contatos" placement="top-start">
            <TextField
              autoFocus
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              variant="outlined"
              size="small"
              sx={{ mt: 1 }}
              inputProps={{ maxLength: CONTACT_NAME_MAX }}
              helperText={`${name.length}/${CONTACT_NAME_MAX}`}
            />
            </Tooltip>
            <Tooltip title="Use DDD + número. Exemplo: (11) 99999-9999" placement="top-start">
            <TextField
              label="Telefone"
              value={phone}
              onChange={handlePhoneChange}
              fullWidth
              variant="outlined"
              placeholder="(00) 00000-0000"
              inputProps={{ maxLength: 15 }}
              size="small"
              helperText={`${unformatPhone(phone).length}/${CONTACT_PHONE_MAX} dígitos`}
            />
            </Tooltip>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Tooltip title="Fecha sem salvar alterações">
            <Button onClick={closeDialog}>Cancelar</Button>
          </Tooltip>
          <Tooltip title="Salva este contato na conexão atual">
            <span>
              <Button
                onClick={handleSave}
                variant="contained"
                disabled={!name.trim() || !phone.trim() || saving}
              >
                {saving ? <CircularProgress size={20} /> : 'Salvar'}
              </Button>
            </span>
          </Tooltip>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Deletar Contato"
        description={`Tem certeza que deseja deletar o contato "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Snackbar
        open={copiedOpen}
        autoHideDuration={1800}
        onClose={() => setCopiedOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setCopiedOpen(false)}>
          Telefone copiado!
        </Alert>
      </Snackbar>
    </Box>
  )
}
