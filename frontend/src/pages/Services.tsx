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
  ThemeIcon,
  Title,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconTools,
  IconFlame,
  IconDroplet,
  IconBolt,
  IconSparkles,
  IconHammer,
  IconWashMachine,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type Service = {
  id: number
  name: string
  description: string
  category: string
}

function getServiceIcon(category: string, name: string) {
  const text = (category + " " + name).toLowerCase()
  if (text.includes("ac") || text.includes("cool") || text.includes("air")) return <IconFlame size={28} />
  if (text.includes("plumb") || text.includes("water") || text.includes("leak") || text.includes("pipe")) return <IconDroplet size={28} />
  if (text.includes("electr") || text.includes("wire") || text.includes("power")) return <IconBolt size={28} />
  if (text.includes("clean")) return <IconSparkles size={28} />
  if (text.includes("carpent") || text.includes("wood")) return <IconHammer size={28} />
  if (text.includes("appliance")) return <IconWashMachine size={28} />
  return <IconTools size={28} />
}

function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get("https://rentproof-backend.onrender.com/services/")
        setServices(response.data)
      } catch (error) {
        console.log("Failed to fetch services:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchServices()
  }, [])

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {/* Page Title */}
        <Stack gap="xs" mb="xl">
          <Badge color="blue" variant="light" size="lg" w="fit-content">
            RentProof Service Network
          </Badge>
          <Title order={1} fw={800}>
            On-Demand Home & Maintenance Services
          </Title>
          <Text c="dimmed" size="md">
            Certified professionals for routine repairs, emergency maintenance, and home upkeep.
          </Text>
        </Stack>

        {/* Service Cards Grid */}
        {loading ? (
          <Center mih={260}>
            <Loader size="lg" />
          </Center>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
            {services.map((service) => (
              <Card
                key={service.id}
                shadow="sm"
                padding="xl"
                radius="md"
                withBorder
                bg="white"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
              >
                <Stack gap="md">
                  <Group justify="space-between" align="center">
                    <ThemeIcon size={55} radius="md" color="blue" variant="light">
                      {getServiceIcon(service.category, service.name)}
                    </ThemeIcon>

                    <Badge variant="light" color="blue" size="sm">
                      {service.category}
                    </Badge>
                  </Group>

                  <div>
                    <Title order={3} size="h4">
                      {service.name}
                    </Title>
                    <Text size="sm" c="dimmed" mt="xs" mih={48} lineClamp={3}>
                      {service.description || "Professional on-demand service delivered by verified RentProof partner technicians."}
                    </Text>
                  </div>
                </Stack>

                <Button
                  fullWidth
                  mt="lg"
                  color="blue"
                  onClick={() => navigate(`/booking/${service.id}`)}
                >
                  Book Service
                </Button>
              </Card>
            ))}
          </SimpleGrid>
        )}

        {/* Tenant Maintenance Callout */}
        <Card shadow="xs" padding="lg" radius="md" withBorder mt="3rem" bg="teal.0">
          <Group justify="space-between" align="center">
            <div>
              <Text fw={700} size="md">
                Are you an active tenant in a RentProof home?
              </Text>
              <Text size="sm" c="dimmed">
                You can raise direct property maintenance requests linked to your lease.
              </Text>
            </div>
            <Button color="teal" onClick={() => navigate("/maintenance/create")}>
              Raise Tenant Request
            </Button>
          </Group>
        </Card>
      </Container>

      <Footer />
    </div>
  )
}

export default Services