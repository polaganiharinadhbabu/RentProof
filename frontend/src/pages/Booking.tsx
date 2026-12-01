import { useState } from "react"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"
import {
  Button,
  Card,
  Container,
  Group,
  Stack,
  Text,
  TextInput,
  Title,
  Alert,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCalendar,
  IconMapPin,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react"

function Booking() {
  const { serviceId } = useParams()
  const navigate = useNavigate()

  const [address, setAddress] = useState("")
  const [scheduledDate, setScheduledDate] = useState("")
  const [message, setMessage] = useState("")

  const handleBooking = async (event: React.FormEvent) => {
    event.preventDefault()

    try {
      const token = localStorage.getItem("access_token")

      const response = await axios.post(
        "https://rentproof-backend.onrender.com/bookings/",
        
        {
  service_id: Number(serviceId),
  address,
  scheduled_date: scheduledDate,
  provider_id: 1
},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      console.log("Booking successful:", response.data)

      setMessage("Booking created successfully!")
    } catch (error) {
      console.log("Booking failed:", error)

      setMessage("Booking failed. Please try again.")
    }
  }

  return (
    <Container size="sm" py="xl">

      {/* Top */}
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

      {/* Booking Card */}
      <Card
        shadow="sm"
        padding="xl"
        radius="md"
        withBorder
      >
        <Stack gap="lg">

          <div>
            <Title order={2}>
              Book Service
            </Title>

            <Text c="dimmed" mt="xs">
              Schedule a professional service at your preferred time.
            </Text>
          </div>

          {/* Service ID */}
          <Card
            padding="md"
            radius="md"
            withBorder
          >
            <Text size="sm" c="dimmed">
              Selected Service
            </Text>

            <Text fw={600} mt={4}>
              Service #{serviceId}
            </Text>
          </Card>

          {/* Address */}
          <TextInput
            label="Service Address"
            placeholder="Enter service address"
            leftSection={<IconMapPin size={18} />}
            value={address}
            onChange={(event) =>
              setAddress(event.currentTarget.value)
            }
            required
          />

          {/* Date */}
          <TextInput
            type="datetime-local"
            label="Scheduled Date & Time"
            leftSection={<IconCalendar size={18} />}
            value={scheduledDate}
            onChange={(event) =>
              setScheduledDate(event.currentTarget.value)
            }
            required
          />

          {/* Submit */}
          <Button
            type="submit"
            size="md"
            leftSection={<IconCheck size={18} />}
            onClick={handleBooking}
            fullWidth
          >
            Confirm Booking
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

export default Booking