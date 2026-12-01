import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Container,
  Group,
  Image,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  Title,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCheck,
  IconAlertCircle,
  IconClipboardCheck,
  IconSparkles,
  IconPlus,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type InspectionRoomItem = {
  id: number
  room_name: string
  notes: string | null
  has_issues: boolean
  issue_description: string | null
  image_url: string | null
  ai_analysis: {
    issue_detected: boolean
    issue_type: string
    confidence: number
    description: string
    analyzed_room: string
  } | null
  created_at: string
}

type InspectionDetail = {
  id: number
  property_id: number
  property_title: string
  property_location: string
  status: string
  created_at: string
  completed_at: string | null
  rooms: InspectionRoomItem[]
}

const ROOM_OPTIONS = [
  { value: "Living Room", label: "Living Room" },
  { value: "Master Bedroom", label: "Master Bedroom" },
  { value: "Bedroom 2", label: "Bedroom 2" },
  { value: "Kitchen", label: "Kitchen" },
  { value: "Bathroom 1", label: "Bathroom 1" },
  { value: "Bathroom 2", label: "Bathroom 2" },
  { value: "Balcony", label: "Balcony" },
  { value: "Dining Area", label: "Dining Area" },
  { value: "Other", label: "Other" },
]

function Inspection() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [submittingRoom, setSubmittingRoom] = useState(false)
  const [propertyId, setPropertyId] = useState<number | null>(null)
  const [propertyTitle, setPropertyTitle] = useState("")
  const [inspection, setInspection] = useState<InspectionDetail | null>(null)

  // Room Form State
  const [selectedRoom, setSelectedRoom] = useState<string | null>("Living Room")
  const [notes, setNotes] = useState("")
  const [hasIssues, setHasIssues] = useState(false)
  const [issueDescription, setIssueDescription] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"green" | "red">("green")

  // Fetch active rental property and initialize inspection
  const initInspection = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("access_token")
      if (!token) {
        navigate("/")
        return
      }

      // 1. Get active rental
      const rentalRes = await axios.get(
        "https://rentproof-backend.onrender.com/rental-requests/my-rental",
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (!rentalRes.data.has_rental) {
        setLoading(false)
        return
      }

      const pId = rentalRes.data.rental.property_id
      setPropertyId(pId)
      setPropertyTitle(rentalRes.data.rental.title)

      // 2. Start or resume inspection
      const startRes = await axios.post(
        "https://rentproof-backend.onrender.com/inspections/",
        { property_id: pId, inspection_type: "move_in" },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      const inspectionId = startRes.data.inspection_id

      // 3. Fetch full inspection details
      const detailRes = await axios.get(
        `https://rentproof-backend.onrender.com/inspections/${inspectionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setInspection(detailRes.data)
    } catch (err: any) {
      console.error("Failed to initialize inspection:", err)
      setMessage("Failed to load property inspection.")
      setMessageType("red")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    initInspection()
  }, [])

  // Handle Photo selection
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setPhoto(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  // Handle Add Room Inspection
  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inspection || !selectedRoom) return

    setSubmittingRoom(true)
    setMessage("")

    try {
      const token = localStorage.getItem("access_token")
      const formData = new FormData()
      formData.append("room_name", selectedRoom)
      if (notes) formData.append("notes", notes)
      formData.append("has_issues", String(hasIssues))
      if (hasIssues && issueDescription) {
        formData.append("issue_description", issueDescription)
      }
      if (photo) {
        formData.append("photo", photo)
      }

      await axios.post(
        `https://rentproof-backend.onrender.com/inspections/${inspection.id}/rooms`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      )

      setMessage(`Room "${selectedRoom}" inspection saved successfully!`)
      setMessageType("green")

      // Reset form
      setNotes("")
      setHasIssues(false)
      setIssueDescription("")
      setPhoto(null)
      setPhotoPreview(null)

      // Refresh inspection details
      const detailRes = await axios.get(
        `https://rentproof-backend.onrender.com/inspections/${inspection.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setInspection(detailRes.data)
    } catch (err: any) {
      console.error("Room addition failed:", err)
      setMessage("Failed to record room inspection.")
      setMessageType("red")
    } finally {
      setSubmittingRoom(false)
    }
  }

  // Handle Complete Inspection
  const handleCompleteInspection = async () => {
    if (!inspection) return

    try {
      const token = localStorage.getItem("access_token")
      await axios.put(
        `https://rentproof-backend.onrender.com/inspections/${inspection.id}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setMessage("Move-in inspection finalized and marked as completed!")
      setMessageType("green")

      const detailRes = await axios.get(
        `https://rentproof-backend.onrender.com/inspections/${inspection.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setInspection(detailRes.data)
    } catch (err) {
      console.error("Failed to complete inspection:", err)
      setMessage("Failed to finalize inspection.")
      setMessageType("red")
    }
  }

  if (loading) {
    return (
      <Center mih="60vh">
        <Loader size="lg" />
      </Center>
    )
  }

  if (!propertyId) {
    return (
      <Container size="md" py="xl">
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate("/my-rental")}
          mb="lg"
        >
          My Rental
        </Button>
        <Card shadow="sm" padding="xl" radius="md" withBorder ta="center">
          <Title order={3}>No Active Rental Found</Title>
          <Text c="dimmed" mt="sm">
            You must have an approved rented property before conducting a move-in inspection.
          </Text>
          <Button mt="md" onClick={() => navigate("/properties")}>
            Browse Properties
          </Button>
        </Card>
      </Container>
    )
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="lg" py="xl" style={{ flex: 1 }}>
      {/* Header */}
      <Group justify="space-between" mb="xl">
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate("/my-rental")}
        >
          Back to My Rental
        </Button>

        <Text fw={700} size="lg">
          RentProof
        </Text>
      </Group>

      <Stack gap="lg">
        {/* Title */}
        <Group justify="space-between" align="center">
          <div>
            <Title order={1}>Move-in Property Inspection</Title>
            <Text c="dimmed" mt={4}>
              Document room conditions, notes, and photos for {propertyTitle}.
            </Text>
          </div>

          <Badge
            color={inspection?.status === "completed" ? "green" : "blue"}
            size="xl"
            variant="light"
          >
            {inspection?.status === "completed" ? "Completed" : "In Progress"}
          </Badge>
        </Group>

        {message && (
          <Alert
            color={messageType}
            icon={messageType === "green" ? <IconCheck size={18} /> : <IconAlertCircle size={18} />}
          >
            {message}
          </Alert>
        )}

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
          {/* Left Column: Room Form */}
          {inspection?.status !== "completed" ? (
            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <form onSubmit={handleAddRoom}>
                <Stack gap="md">
                  <Title order={3}>Record Room Condition</Title>

                  <Select
                    label="Select Room"
                    data={ROOM_OPTIONS}
                    value={selectedRoom}
                    onChange={(val) => setSelectedRoom(val)}
                    required
                  />

                  <Textarea
                    label="Inspection Notes"
                    placeholder="Describe overall cleanliness, wall paint, lighting, fittings..."
                    value={notes}
                    onChange={(e) => setNotes(e.currentTarget.value)}
                    minRows={3}
                  />

                  <Checkbox
                    label="Visible issue or damage found in this room"
                    checked={hasIssues}
                    onChange={(e) => setHasIssues(e.currentTarget.checked)}
                  />

                  {hasIssues && (
                    <Textarea
                      label="Issue Description"
                      placeholder="Specify defect (e.g. leaking sink tap, hairline wall crack, loose door lock)"
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.currentTarget.value)}
                      required
                    />
                  )}

                  {/* Photo Upload */}
                  <div>
                    <Text size="sm" fw={500} mb={4}>
                      Room / Defect Photo (Optional)
                    </Text>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                    />
                    {photoPreview && (
                      <Image
                        src={photoPreview}
                        alt="Preview"
                        h={160}
                        radius="md"
                        mt="sm"
                        fit="cover"
                      />
                    )}
                  </div>

                  <Button
                    type="submit"
                    leftSection={<IconPlus size={18} />}
                    loading={submittingRoom}
                    fullWidth
                  >
                    Save Room Inspection
                  </Button>
                </Stack>
              </form>
            </Card>
          ) : (
            <Card shadow="sm" padding="xl" radius="md" withBorder ta="center">
              <Stack align="center" gap="md" py="lg">
                <ThemeIcon size={60} radius="xl" color="green" variant="light">
                  <IconCheck size={32} />
                </ThemeIcon>
                <Title order={3}>Inspection Finalized</Title>
                <Text c="dimmed">
                  This move-in inspection has been officially completed and sealed for records.
                </Text>
              </Stack>
            </Card>
          )}

          {/* Right Column: Completed Rooms Summary */}
          <Stack gap="md">
            <Group justify="space-between" align="center">
              <Title order={3}>
                Inspected Rooms ({inspection?.rooms.length || 0})
              </Title>

              {inspection?.status !== "completed" && (inspection?.rooms.length || 0) > 0 && (
                <Button
                  color="green"
                  variant="filled"
                  leftSection={<IconClipboardCheck size={18} />}
                  onClick={handleCompleteInspection}
                >
                  Finalize Inspection
                </Button>
              )}
            </Group>

            {(!inspection?.rooms || inspection.rooms.length === 0) ? (
              <Card shadow="xs" padding="xl" radius="md" withBorder ta="center">
                <Text c="dimmed">
                  No rooms have been recorded yet. Add your first room on the left to begin!
                </Text>
              </Card>
            ) : (
              <Stack gap="md">
                {inspection.rooms.map((room) => (
                  <Card key={room.id} shadow="xs" padding="md" radius="md" withBorder>
                    <Stack gap="xs">
                      <Group justify="space-between">
                        <Text fw={700}>{room.room_name}</Text>
                        <Badge
                          color={room.has_issues ? "red" : "green"}
                          variant="light"
                        >
                          {room.has_issues ? "Issue Reported" : "Condition Good"}
                        </Badge>
                      </Group>

                      {room.notes && (
                        <Text size="sm">
                          <strong>Notes:</strong> {room.notes}
                        </Text>
                      )}

                      {room.has_issues && room.issue_description && (
                        <Text size="sm" c="red.7">
                          <strong>Issue Details:</strong> {room.issue_description}
                        </Text>
                      )}

                      {room.image_url && (
                        <Image
                          src={room.image_url}
                          alt={room.room_name}
                          h={140}
                          radius="sm"
                          fit="cover"
                        />
                      )}

                      {/* AI Vision Scan Result */}
                      {room.ai_analysis && (
                        <Card padding="xs" radius="sm" bg="blue.0" withBorder>
                          <Group gap="xs">
                            <ThemeIcon size="sm" color="blue" variant="light">
                              <IconSparkles size={14} />
                            </ThemeIcon>
                            <Text size="xs" fw={600} c="blue.8">
                              AI Vision Scan:
                            </Text>
                          </Group>
                          <Text size="xs" c="dimmed" mt={2}>
                            {room.ai_analysis.description} (Confidence: {Math.round(room.ai_analysis.confidence * 100)}%)
                          </Text>
                        </Card>
                      )}
                    </Stack>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>
        </SimpleGrid>
      </Stack>
      </Container>
      <Footer />
    </div>
  )
}

export default Inspection
