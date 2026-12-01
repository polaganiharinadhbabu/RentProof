import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Badge,
  Button,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCalendar,
  IconCamera,
  IconMapPin,
} from "@tabler/icons-react"

type Booking = {
  id: number
  customer_id: number
  service_id: number
  provider_id: number | null
  status: string
  address: string
  scheduled_date: string
  created_at: string
}

function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("access_token")

        const response = await axios.get(
          "https://rentproof-backend.onrender.com/bookings/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        setBookings(response.data)
      } catch (error) {
        console.log("Failed to fetch bookings:", error)
      }
    }

    fetchBookings()
  }, [])

  const getStatusColor = (status: string) => {
    if (status === "completed") return "green"
    if (status === "in_progress") return "blue"
    if (status === "accepted") return "cyan"
    if (status === "pending") return "yellow"
    return "gray"
  }

  return (
    <Container size="lg" py="xl">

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

      <Stack gap="xs" mb="xl">
        <Title order={1}>My Bookings</Title>

        <Text c="dimmed">
          Track your current and previous service bookings.
        </Text>
      </Stack>

      {bookings.length === 0 ? (
        <Card
          shadow="sm"
          padding="xl"
          radius="md"
          withBorder
        >
          <Stack align="center">
            <Title order={3}>No bookings yet</Title>

            <Text c="dimmed">
              You haven't booked any services yet.
            </Text>

            <Button onClick={() => navigate("/services")}>
              Browse Services
            </Button>
          </Stack>
        </Card>
      ) : (
        <SimpleGrid
          cols={{ base: 1, sm: 2 }}
          spacing="lg"
        >
          {bookings.map((booking) => (
            <Card
              key={booking.id}
              shadow="sm"
              padding="lg"
              radius="md"
              withBorder
            >
              <Stack gap="md">

                <Group justify="space-between">
                  <Title order={3}>
                    Booking #{booking.id}
                  </Title>

                  <Badge
                    color={getStatusColor(booking.status)}
                    variant="light"
                  >
                    {booking.status.replace("_", " ")}
                  </Badge>
                </Group>

                <Text>
                  <strong>Service:</strong> #{booking.service_id}
                </Text>

                <Group gap="xs">
                  <IconMapPin size={18} />

                  <Text size="sm">
                    {booking.address}
                  </Text>
                </Group>

                <Group gap="xs">
                  <IconCalendar size={18} />

                  <Text size="sm">
                    {new Date(
                      booking.scheduled_date
                    ).toLocaleString()}
                  </Text>
                </Group>

                <Button
                  leftSection={<IconCamera size={18} />}
                  onClick={() =>
                    navigate(
                      `/booking/${booking.id}/upload`
                    )
                  }
                  fullWidth
                >
                  Upload Photo
                </Button>

              </Stack>
            </Card>
          ))}
        </SimpleGrid>
      )}

    </Container>
  )
}

export default MyBookings