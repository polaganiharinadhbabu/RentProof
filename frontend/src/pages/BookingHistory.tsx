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
  IconMapPin,
  IconStar,
} from "@tabler/icons-react"

type Booking = {
  id: number
  service_id: number
  status: string
  address: string
  scheduled_date: string
}

function BookingHistory() {
  const [bookings, setBookings] = useState<Booking[]>([])

  const navigate = useNavigate()

  useEffect(() => {
    const fetchHistory = async () => {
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

        const completedBookings = response.data.filter(
          (booking: Booking) => booking.status === "completed"
        )

        setBookings(completedBookings)
      } catch (error) {
        console.log("Failed to fetch booking history:", error)
      }
    }

    fetchHistory()
  }, [])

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
        <Title order={1}>
          Booking History
        </Title>

        <Text c="dimmed">
          View your completed services and share your experience.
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
            <Title order={3}>
              No completed bookings
            </Title>

            <Text c="dimmed">
              Your completed bookings will appear here.
            </Text>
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
                    color="green"
                    variant="light"
                  >
                    Completed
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
                  leftSection={<IconStar size={18} />}
                  onClick={() =>
                    navigate(`/review/${booking.id}`)
                  }
                  fullWidth
                >
                  Leave Review
                </Button>

              </Stack>
            </Card>
          ))}
        </SimpleGrid>
      )}

    </Container>
  )
}

export default BookingHistory