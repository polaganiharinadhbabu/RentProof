import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Badge,
  Button,
  Card,
  Container,
  Group,
  Image,
  SimpleGrid,
  Stack,
  Text,
  Title,
  ThemeIcon,
  Alert,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconHome,
  IconMapPin,
  IconCalendar,
  IconClipboardCheck,
  IconTools,
  IconBuilding,
  IconAlertCircle,
  IconListCheck,
  IconPlus,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type RentalInfo = {
  lease_id: number
  property_id: number
  title: string
  location: string
  property_type: string
  rent: number
  bedrooms: number
  description: string | null
  image_url: string | null
  start_date: string
  lease_status: string
  property_status: string
}

type RentalRequestItem = {
  id: number
  property_id: number
  property_title: string
  property_location: string
  property_rent: number
  status: string
  rejection_reason?: string | null
  created_at: string
}


function MyRental() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [rental, setRental] = useState<RentalInfo | null>(null)
  const [rentalRequests, setRentalRequests] = useState<RentalRequestItem[]>([])
  const [error, setError] = useState("")

  const fetchRentalData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("access_token")
      if (!token) {
        navigate("/login")
        return
      }

      // 1. Fetch active rental lease
      const rentalRes = await axios.get(
        "https://rentproof-backend.onrender.com/rental-requests/my-rental",
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (rentalRes.data.has_rental) {
        setRental(rentalRes.data.rental)
      } else {
        setRental(null)
      }

      // 2. Fetch user's rental requests
      const requestsRes = await axios.get(
        "https://rentproof-backend.onrender.com/rental-requests/",
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setRentalRequests(requestsRes.data)
    } catch (err: any) {
      console.error("Error fetching rental info:", err)
      setError("Failed to load rental details.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRentalData()
  }, [])

  const getRequestBadgeColor = (status: string) => {
    if (status === "approved") return "green"
    if (status === "rejected") return "red"
    return "yellow"
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {error && (
          <Alert color="red" icon={<IconAlertCircle size={18} />} mb="lg">
            {error}
          </Alert>
        )}

        {loading ? (
          <Center mih={300}>
            <Loader size="lg" />
          </Center>
        ) : rental ? (
          /* Active Tenant Hub */
          <Stack gap="xl">
            <div>
              <Group justify="space-between" align="center">
                <div>
                  <Title order={1} fw={800}>
                    My Rental Property
                  </Title>
                  <Text c="dimmed" mt={4}>
                    Manage your active lease, move-in condition audit, and home maintenance.
                  </Text>
                </div>

                <Badge color="green" size="xl" variant="filled">
                  Active Lease
                </Badge>
              </Group>
            </div>

            {/* Active Property Card */}
            <Card shadow="sm" padding="0" radius="md" withBorder bg="white" style={{ overflow: "hidden" }}>
              <SimpleGrid cols={{ base: 1, md: 3 }} spacing="0">
                {/* Photo */}
                <Image
                  src={
                    rental.image_url ||
                    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
                  }
                  alt={rental.title}
                  h="100%"
                  mih={230}
                  fit="cover"
                />

                {/* Content */}
                <Stack gap="sm" p="xl" style={{ gridColumn: "span 2", justifyContent: "space-between" }}>
                  <div>
                    <Group justify="space-between" align="flex-start">
                      <div>
                        <Title order={2} size="h3">
                          {rental.title}
                        </Title>
                        <Group gap={4} mt={4}>
                          <IconMapPin size={16} color="gray" />
                          <Text size="sm" c="dimmed">
                            {rental.location}
                          </Text>
                        </Group>
                      </div>

                      <Text fw={800} size="xl" c="blue.8">
                        ₹{rental.rent.toLocaleString()}{" "}
                        <Text component="span" size="sm" fw={400} c="dimmed">
                          / month
                        </Text>
                      </Text>
                    </Group>

                    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm" mt="md">
                      <Card padding="xs" radius="sm" withBorder bg="gray.0">
                        <Group gap="xs">
                          <IconHome size={18} />
                          <div>
                            <Text size="10px" c="dimmed" tt="uppercase">Configuration</Text>
                            <Text fw={600} size="sm">{rental.bedrooms} BHK</Text>
                          </div>
                        </Group>
                      </Card>

                      <Card padding="xs" radius="sm" withBorder bg="gray.0">
                        <Group gap="xs">
                          <IconBuilding size={18} />
                          <div>
                            <Text size="10px" c="dimmed" tt="uppercase">Property Type</Text>
                            <Text fw={600} size="sm">{rental.property_type}</Text>
                          </div>
                        </Group>
                      </Card>

                      <Card padding="xs" radius="sm" withBorder bg="gray.0">
                        <Group gap="xs">
                          <IconCalendar size={18} />
                          <div>
                            <Text size="10px" c="dimmed" tt="uppercase">Lease Started</Text>
                            <Text fw={600} size="sm">
                              {new Date(rental.start_date).toLocaleDateString()}
                            </Text>
                          </div>
                        </Group>
                      </Card>
                    </SimpleGrid>

                    {rental.description && (
                      <Text size="xs" c="dimmed" mt="md" lineClamp={2}>
                        {rental.description}
                      </Text>
                    )}
                  </div>
                </Stack>
              </SimpleGrid>
            </Card>

            {/* Tenant Actions: Move-in Inspection & Maintenance */}
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
              {/* Move-in Inspection Card */}
              <Card shadow="sm" padding="xl" radius="md" withBorder bg="white">
                <Stack gap="md" justify="space-between" style={{ height: "100%" }}>
                  <div>
                    <ThemeIcon size={50} radius="md" color="teal" variant="light" mb="xs">
                      <IconClipboardCheck size={28} />
                    </ThemeIcon>

                    <Title order={3} size="h4">
                      Digital Move-in Inspection
                    </Title>

                    <Text size="sm" c="dimmed" mt="xs">
                      Keep your property's condition digitally recorded. Take photos of your rooms and record the condition of your home when you move in to protect your security deposit.
                    </Text>
                  </div>

                  <Button
                    color="teal"
                    size="md"
                    leftSection={<IconClipboardCheck size={18} />}
                    onClick={() => navigate("/inspection")}
                    fullWidth
                  >
                    Start / View Move-in Inspection
                  </Button>
                </Stack>
              </Card>

              {/* Maintenance & Services Card */}
              <Card shadow="sm" padding="xl" radius="md" withBorder bg="white">
                <Stack gap="md" justify="space-between" style={{ height: "100%" }}>
                  <div>
                    <ThemeIcon size={50} radius="md" color="blue" variant="light" mb="xs">
                      <IconTools size={28} />
                    </ThemeIcon>

                    <Title order={3} size="h4">
                      Maintenance & Services
                    </Title>

                    <Text size="sm" c="dimmed" mt="xs">
                      Need help with your rented property? Request trusted home services directly through RentProof for AC, plumbing, electrical, or carpentry repairs.
                    </Text>
                  </div>

                  <Group grow>
                    <Button
                      color="blue"
                      size="md"
                      leftSection={<IconPlus size={18} />}
                      onClick={() => navigate("/maintenance/create")}
                    >
                      Report Issue
                    </Button>
                    <Button
                      variant="light"
                      color="blue"
                      size="md"
                      leftSection={<IconListCheck size={18} />}
                      onClick={() => navigate("/maintenance")}
                    >
                      View Requests
                    </Button>
                  </Group>
                </Stack>
              </Card>
            </SimpleGrid>
          </Stack>
        ) : (
          /* Empty State */
          <Stack gap="xl" py="lg">
            <Card shadow="sm" padding="xl" radius="md" withBorder ta="center" py={60} bg="white">
              <Stack align="center" gap="md">
                <ThemeIcon size={64} radius="xl" color="blue" variant="light">
                  <IconHome size={34} />
                </ThemeIcon>

                <Title order={2}>You don't have an active rental yet.</Title>

                <Text c="dimmed" maw={480}>
                  Browse available apartments, flats, and villas on RentProof and submit a rental request to unlock your tenant portal.
                </Text>

                <Button
                  size="md"
                  color="blue"
                  onClick={() => navigate("/properties")}
                  leftSection={<IconBuilding size={18} />}
                >
                  Find a Home
                </Button>
              </Stack>
            </Card>
          </Stack>
        )}

        {/* Submitted Rental Requests */}
        {rentalRequests.length > 0 && (
          <Stack gap="md" mt="2rem">
            <Title order={3} size="h4">
              My Submitted Rental Requests ({rentalRequests.length})
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {rentalRequests.map((req) => (
                <Card key={req.id} shadow="xs" padding="md" radius="md" withBorder bg="white">
                  <Group justify="space-between" align="flex-start">
                    <div>
                      <Text fw={600}>{req.property_title}</Text>
                      <Text size="xs" c="dimmed">📍 {req.property_location}</Text>
                      <Text size="sm" fw={700} c="blue" mt={4}>
                        ₹{req.property_rent.toLocaleString()} / month
                      </Text>
                    </div>

                    <Badge color={getRequestBadgeColor(req.status)} variant="light" size="lg">
                      {req.status.toUpperCase()}
                    </Badge>
                  </Group>

                  {/* Rejection Feedback */}
                  {req.status === "rejected" && (
                    <Alert color="red" title="Application Rejected by Landlord" mt="sm" icon={<IconAlertCircle size={16} />}>
                      <Text size="xs" fw={500}>
                        Reason: {req.rejection_reason || "Application does not meet current rental requirements."}
                      </Text>
                    </Alert>
                  )}

                  {/* Approved Feedback & Next Steps */}
                  {req.status === "approved" && (
                    <Alert color="teal" title="Application Approved! 🎉" mt="sm">
                      <Text size="xs">
                        The property owner has accepted your application! Your rental tenancy is officially active.
                      </Text>
                      <Button
                        size="xs"
                        color="teal"
                        mt="xs"
                        onClick={() => navigate("/inspection")}
                        leftSection={<IconClipboardCheck size={14} />}
                      >
                        Start Move-in Inspection
                      </Button>
                    </Alert>
                  )}

                  {/* Pending Feedback */}
                  {req.status === "pending" && (
                    <Alert color="yellow" title="Review In Progress" mt="sm">
                      <Text size="xs" c="dimmed">
                        Your request is pending review by the property owner. You will receive an in-app notification when a decision is made.
                      </Text>
                    </Alert>
                  )}

                  <Group justify="space-between" mt="md">
                    <Text size="xs" c="dimmed">
                      Submitted on {new Date(req.created_at).toLocaleDateString()}
                    </Text>

                    {req.status === "approved" && !rental && (
                      <Button size="xs" onClick={() => fetchRentalData()}>
                        Refresh Active Lease
                      </Button>
                    )}
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          </Stack>
        )}

      </Container>

      <Footer />
    </div>
  )
}

export default MyRental
