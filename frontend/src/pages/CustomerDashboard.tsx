import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  AppShell,
  Badge,
  Burger,
  Button,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
  ThemeIcon,
} from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import {
  IconHome,
  IconBuilding,
  IconKey,
  IconClipboardCheck,
  IconTools,
  IconCalendar,
  IconHistory,
  IconUser,
  IconLogout,
} from "@tabler/icons-react"

function CustomerDashboard() {
  const navigate = useNavigate()
  const [opened, { toggle }] = useDisclosure()
  const [hasActiveRental, setHasActiveRental] = useState(false)
  const [rentalTitle, setRentalTitle] = useState("")

  useEffect(() => {
    const checkRental = async () => {
      try {
        const token = localStorage.getItem("access_token")
        if (!token) return

        const res = await axios.get(
          "https://rentproof-backend.onrender.com/rental-requests/my-rental",
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (res.data.has_rental) {
          setHasActiveRental(true)
          setRentalTitle(res.data.rental.title)
        }
      } catch (err) {
        console.log("Rental status check:", err)
      }
    }

    checkRental()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("access_token")
    navigate("/")
  }

  return (
    <AppShell
      header={{ height: 70 }}
      navbar={{
        width: 250,
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      {/* Header */}
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
            />
            <Title order={3}>RentProof</Title>
          </Group>

          <Badge color="green" size="lg" variant="light">
            Customer & Tenant
          </Badge>
        </Group>
      </AppShell.Header>

      {/* Sidebar */}
      <AppShell.Navbar p="md">
        <Stack gap="sm">
          <Button
            variant="light"
            leftSection={<IconHome size={18} />}
            onClick={() => navigate("/dashboard")}
            fullWidth
          >
            Dashboard
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconBuilding size={18} />}
            onClick={() => navigate("/properties")}
            fullWidth
          >
            Find Properties
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconKey size={18} />}
            onClick={() => navigate("/my-rental")}
            fullWidth
          >
            My Rental
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconClipboardCheck size={18} />}
            onClick={() => navigate("/inspection")}
            fullWidth
          >
            Move-in Inspection
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconTools size={18} />}
            onClick={() => navigate("/maintenance")}
            fullWidth
          >
            Maintenance Requests
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconCalendar size={18} />}
            onClick={() => navigate("/bookings")}
            fullWidth
          >
            My Bookings
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconHistory size={18} />}
            onClick={() => navigate("/booking-history")}
            fullWidth
          >
            Booking History
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconUser size={18} />}
            onClick={() => navigate("/profile")}
            fullWidth
          >
            Profile
          </Button>

          <Button
            color="red"
            variant="subtle"
            leftSection={<IconLogout size={18} />}
            onClick={handleLogout}
            fullWidth
          >
            Logout
          </Button>
        </Stack>
      </AppShell.Navbar>

      {/* Main Content */}
      <AppShell.Main>
        <Container size="lg">
          <Stack gap="xl">
            {/* Welcome Banner */}
            <div>
              <Title order={1}>Welcome to RentProof 👋</Title>
              <Text c="dimmed" mt="xs">
                Your integrated platform for discovering rental homes, move-in inspections, and professional maintenance.
              </Text>
            </div>

            {/* Active Rental Banner (if tenant) */}
            {hasActiveRental && (
              <Card shadow="xs" padding="lg" radius="md" withBorder bg="teal.0">
                <Group justify="space-between">
                  <div>
                    <Badge color="teal" variant="filled" size="md">
                      Active Rental
                    </Badge>
                    <Title order={3} mt={4}>{rentalTitle}</Title>
                    <Text size="sm" c="dimmed">
                      Ready to conduct your move-in inspection or report maintenance issues?
                    </Text>
                  </div>
                  <Button
                    color="teal"
                    onClick={() => navigate("/my-rental")}
                  >
                    Open My Rental Hub
                  </Button>
                </Group>
              </Card>
            )}

            {/* RentProof Core Sections */}
            <div>
              <Title order={2} mb="md">Rental & Property Operations</Title>
              <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                {/* 1. Find Properties */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={52} radius="md" color="indigo" variant="light">
                      <IconBuilding size={28} />
                    </ThemeIcon>
                    <Title order={4}>Explore Properties</Title>
                    <Text size="sm" c="dimmed" ta="center" mih={40}>
                      Find apartments, flats, and villas available for rent.
                    </Text>
                    <Button
                      color="indigo"
                      onClick={() => navigate("/properties")}
                      fullWidth
                    >
                      Browse Homes
                    </Button>
                  </Stack>
                </Card>

                {/* 2. My Rental */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={52} radius="md" color="teal" variant="light">
                      <IconKey size={28} />
                    </ThemeIcon>
                    <Title order={4}>My Rental Property</Title>
                    <Text size="sm" c="dimmed" ta="center" mih={40}>
                      View your active lease, rental start date, and unit details.
                    </Text>
                    <Button
                      color="teal"
                      onClick={() => navigate("/my-rental")}
                      fullWidth
                    >
                      View My Rental
                    </Button>
                  </Stack>
                </Card>

                {/* 3. Move-in Inspection */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={52} radius="md" color="blue" variant="light">
                      <IconClipboardCheck size={28} />
                    </ThemeIcon>
                    <Title order={4}>Move-in Inspection</Title>
                    <Text size="sm" c="dimmed" ta="center" mih={40}>
                      Perform room-by-room condition checks and defect photo uploads.
                    </Text>
                    <Button
                      color="blue"
                      onClick={() => navigate("/inspection")}
                      fullWidth
                    >
                      Inspect Property
                    </Button>
                  </Stack>
                </Card>
              </SimpleGrid>
            </div>

            {/* Maintenance & Services Section */}
            <div>
              <Title order={2} mb="md">Maintenance & Services</Title>
              <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
                {/* Maintenance Request */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={46} radius="md" color="orange" variant="light">
                      <IconTools size={24} />
                    </ThemeIcon>
                    <Title order={4} ta="center">Maintenance</Title>
                    <Text size="xs" c="dimmed" ta="center" mih={32}>
                      Report plumbing, electrical, or AC issues.
                    </Text>
                    <Button
                      color="orange"
                      size="xs"
                      onClick={() => navigate("/maintenance")}
                      fullWidth
                    >
                      Maintenance Requests
                    </Button>
                  </Stack>
                </Card>

                {/* On-Demand Services */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={46} radius="md" color="cyan" variant="light">
                      <IconCalendar size={24} />
                    </ThemeIcon>
                    <Title order={4} ta="center">Book Service</Title>
                    <Text size="xs" c="dimmed" ta="center" mih={32}>
                      Book professional home repair services.
                    </Text>
                    <Button
                      color="cyan"
                      size="xs"
                      onClick={() => navigate("/services")}
                      fullWidth
                    >
                      Browse Services
                    </Button>
                  </Stack>
                </Card>

                {/* Bookings */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={46} radius="md" color="violet" variant="light">
                      <IconHistory size={24} />
                    </ThemeIcon>
                    <Title order={4} ta="center">Bookings</Title>
                    <Text size="xs" c="dimmed" ta="center" mih={32}>
                      Track active on-demand service jobs.
                    </Text>
                    <Button
                      color="violet"
                      size="xs"
                      onClick={() => navigate("/bookings")}
                      fullWidth
                    >
                      View Bookings
                    </Button>
                  </Stack>
                </Card>

                {/* Profile */}
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack align="center" gap="sm">
                    <ThemeIcon size={46} radius="md" color="gray" variant="light">
                      <IconUser size={24} />
                    </ThemeIcon>
                    <Title order={4} ta="center">My Profile</Title>
                    <Text size="xs" c="dimmed" ta="center" mih={32}>
                      Account and authentication credentials.
                    </Text>
                    <Button
                      variant="light"
                      color="gray"
                      size="xs"
                      onClick={() => navigate("/profile")}
                      fullWidth
                    >
                      View Profile
                    </Button>
                  </Stack>
                </Card>
              </SimpleGrid>
            </div>
          </Stack>
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}

export default CustomerDashboard