import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Alert,
  Button,
  Card,
  Container,
  Image,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconTools,
  IconAlertCircle,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

const CATEGORIES = [
  { value: "AC Repair", label: "AC Repair" },
  { value: "Plumbing", label: "Plumbing" },
  { value: "Electrical", label: "Electrical" },
  { value: "Cleaning", label: "Cleaning" },
  { value: "Carpentry", label: "Carpentry" },
  { value: "Appliance Repair", label: "Appliance Repair" },
  { value: "Other", label: "Other / General Maintenance" },
]

function CreateMaintenance() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [propertyId, setPropertyId] = useState<number | null>(null)
  const [propertyTitle, setPropertyTitle] = useState("")

  const [category, setCategory] = useState<string | null>("Plumbing")
  const [description, setDescription] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const fetchRental = async () => {
      setLoading(true)
      try {
        const token = localStorage.getItem("access_token")
        if (!token) {
          navigate("/login")
          return
        }

        const res = await axios.get(
          "https://rentproof-backend.onrender.com/rental-requests/my-rental",
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (res.data.has_rental) {
          setPropertyId(res.data.rental.property_id)
          setPropertyTitle(res.data.rental.title)
        }
      } catch (err) {
        console.error("Failed to load rental details:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchRental()
  }, [])

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setPhoto(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!propertyId || !category || !description) return

    setSubmitting(true)
    setMessage("")

    try {
      const token = localStorage.getItem("access_token")
      const formData = new FormData()
      formData.append("property_id", String(propertyId))
      formData.append("category", category)
      formData.append("description", description)
      if (photo) {
        formData.append("photo", photo)
      }

      await axios.post(
        "https://rentproof-backend.onrender.com/maintenance/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      )

      navigate("/maintenance")
    } catch (err: any) {
      console.error("Maintenance creation failed:", err)
      setMessage("Failed to submit maintenance request. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="sm" py="xl" style={{ flex: 1 }}>
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate("/my-rental")}
          mb="md"
        >
          Back to My Rental
        </Button>

        {loading ? (
          <Center mih={260}>
            <Loader size="lg" />
          </Center>
        ) : !propertyId ? (
          <Card shadow="sm" padding="xl" radius="md" withBorder ta="center" bg="white">
            <Title order={3}>No Active Rental Found</Title>
            <Text c="dimmed" mt="sm">
              You must have an active rental property to raise a maintenance service request.
            </Text>
            <Button mt="md" color="blue" onClick={() => navigate("/properties")}>
              Find Rental Property
            </Button>
          </Card>
        ) : (
          <Card shadow="sm" padding="xl" radius="md" withBorder bg="white">
            <Stack gap="lg">
              <div>
                <Title order={2}>Raise Maintenance Request</Title>
                <Text c="dimmed" mt={4}>
                  Report an issue in your rented home ({propertyTitle}).
                </Text>
              </div>

              {message && (
                <Alert color="red" icon={<IconAlertCircle size={18} />}>
                  {message}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <Stack gap="md">
                  <Select
                    label="Issue Category"
                    placeholder="Select service type"
                    data={CATEGORIES}
                    value={category}
                    onChange={(val) => setCategory(val)}
                    required
                  />

                  <Textarea
                    label="Issue Description"
                    placeholder="Describe the issue in detail (e.g. Master bathroom sink leaking continuously, needs pipe tightening or gasket replacement)..."
                    value={description}
                    onChange={(e) => setDescription(e.currentTarget.value)}
                    minRows={4}
                    required
                  />

                  <div>
                    <Text size="sm" fw={500} mb={4}>
                      Attach Photo of Defect (Optional)
                    </Text>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                    />
                    {photoPreview && (
                      <Image
                        src={photoPreview}
                        alt="Defect Preview"
                        h={180}
                        radius="md"
                        mt="sm"
                        fit="cover"
                      />
                    )}
                  </div>

                  <Button
                    type="submit"
                    size="md"
                    color="blue"
                    leftSection={<IconTools size={18} />}
                    loading={submitting}
                    fullWidth
                  >
                    Submit Maintenance Request
                  </Button>
                </Stack>
              </form>
            </Stack>
          </Card>
        )}
      </Container>

      <Footer />
    </div>
  )
}

export default CreateMaintenance
