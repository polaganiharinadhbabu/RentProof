import { useState } from "react"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"
import {
  Alert,
  Button,
  Card,
  Container,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCamera,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react"

function BookingImageUpload() {
  const { bookingId } = useParams()
  const navigate = useNavigate()

  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState("")

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!file) {
      setMessage("Please select an image.")
      return
    }

    try {
      const token = localStorage.getItem("access_token")

      const formData = new FormData()
      formData.append("file", file)

      const response = await axios.post(
        `https://rentproof-backend.onrender.com/booking-images/${bookingId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      console.log("Image uploaded:", response.data)

      setMessage("Image uploaded successfully!")
    } catch (error) {
      console.log("Image upload failed:", error)

      setMessage("Image upload failed. Please try again.")
    }
  }

  return (
    <Container size="sm" py="xl">

      {/* Header */}
      <Group justify="space-between" mb="xl">
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>

        <Text fw={700} size="lg">
          RentProof
        </Text>
      </Group>

      {/* Upload Card */}
      <Card
        shadow="sm"
        padding="xl"
        radius="md"
        withBorder
      >
        <Stack gap="lg">

          <div>
            <Title order={2}>
              Upload Booking Image
            </Title>

            <Text c="dimmed" mt="xs">
              Upload a photo related to your service booking.
            </Text>
          </div>

          {/* Booking Info */}
          <Card
            padding="md"
            radius="md"
            withBorder
          >
            <Text size="sm" c="dimmed">
              Booking
            </Text>

            <Text fw={600} mt={4}>
              Booking #{bookingId}
            </Text>
          </Card>

          {/* File Selection */}
          <Card
            padding="xl"
            radius="md"
            withBorder
          >
            <Stack align="center" gap="md">

              <IconCamera
                size={50}
                stroke={1.5}
              />

              <Text fw={500}>
                Select an image
              </Text>

              <Text
                size="sm"
                c="dimmed"
                ta="center"
              >
                JPG or PNG images are supported.
              </Text>

              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(event) => {
                  const selectedFile =
                    event.target.files?.[0] || null

                  setFile(selectedFile)
                  setMessage("")
                }}
              />

              {file && (
                <Text size="sm" fw={500}>
                  Selected: {file.name}
                </Text>
              )}

            </Stack>
          </Card>

          {/* Upload Button */}
          <Button
            type="submit"
            size="md"
            leftSection={<IconCamera size={18} />}
            onClick={handleUpload}
            fullWidth
          >
            Upload Image
          </Button>

          {/* Message */}
          {message && (
            <Alert
              color={
                message.includes("successfully")
                  ? "green"
                  : "red"
              }
              icon={
                message.includes("successfully")
                  ? <IconCheck size={18} />
                  : <IconAlertCircle size={18} />
              }
            >
              {message}
            </Alert>
          )}

        </Stack>
      </Card>
    </Container>
  )
}

export default BookingImageUpload