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
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
  ThemeIcon,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconMapPin,
  IconHome,
  IconBuilding,
  IconSearch,
  IconShieldCheck,
  IconClipboardCheck,
  IconTools,
  IconBed,
  IconBath,
  IconArrowRight,
  IconKey,
  IconSparkles,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type Property = {
  id: number
  title: string
  location: string
  property_type: string
  rent: number
  bedrooms: number
  bathrooms: number
  available_from: string
  description: string | null
  image_url: string | null
  furnishing_status: string
  status: string
}

type ActiveRental = {
  lease_id: number
  property_id: number
  title: string
  location: string
  rent: number
  bedrooms: number
  start_date: string
}

function Home() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [activeRental, setActiveRental] = useState<ActiveRental | null>(null)

  // Search Filters
  const [locationSearch, setLocationSearch] = useState("")
  const [bhkFilter, setBhkFilter] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [budgetFilter, setBudgetFilter] = useState<string | null>(null)

  const fetchProperties = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (locationSearch) params.location = locationSearch
      if (bhkFilter && bhkFilter !== "All") params.bedrooms = Number(bhkFilter)
      if (typeFilter && typeFilter !== "All") params.property_type = typeFilter
      if (budgetFilter && budgetFilter !== "All") {
        params.max_rent = Number(budgetFilter)
      }

      const res = await axios.get("https://rentproof-backend.onrender.com/properties/", { params })
      setProperties(res.data)
    } catch (err) {
      console.error("Failed to fetch properties:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()

    // Check active rental
    const token = localStorage.getItem("access_token")
    if (token) {
      axios
        .get("https://rentproof-backend.onrender.com/rental-requests/my-rental", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data.has_rental) {
            setActiveRental(res.data.rental)
          }
        })
        .catch(() => {})
    }
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchProperties()
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      {/* Hero Section with Search Box */}
      <section
        style={{
          background: "linear-gradient(135deg, #0b7285 0%, #1864ab 50%, #0c8599 100%)",
          color: "white",
          padding: "70px 0 80px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container size="xl">
          <Stack align="center" ta="center" gap="md" mb="xl">
            <Badge
              size="lg"
              variant="filled"
              color="teal"
              leftSection={<IconSparkles size={14} />}
            >
              Smart Rental Platform
            </Badge>

            <Title
              order={1}
              style={{
                fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
                fontWeight: 900,
                letterSpacing: "-0.5px",
                lineHeight: 1.15,
                maxWidth: 800,
              }}
            >
              Find a home you can trust.
            </Title>

            <Text
              size="lg"
              c="gray.1"
              maw={680}
              style={{ fontSize: "1.15rem", lineHeight: 1.6 }}
            >
              Explore verified apartments and homes with digital move-in condition audits, transparent leases, and on-demand maintenance.
            </Text>
          </Stack>

          {/* Search Bar Card */}
          <Card
            shadow="xl"
            radius="lg"
            padding="lg"
            style={{
              maxWidth: 1050,
              margin: "0 auto",
              backgroundColor: "white",
            }}
          >
            <form onSubmit={handleSearch}>
              <SimpleGrid cols={{ base: 1, sm: 2, md: 5 }} spacing="sm">
                <TextInput
                  label="Location"
                  placeholder="e.g. Madhapur, Hitec City"
                  leftSection={<IconMapPin size={16} />}
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.currentTarget.value)}
                />

                <Select
                  label="Configuration"
                  placeholder="Any BHK"
                  data={[
                    { value: "All", label: "Any BHK" },
                    { value: "1", label: "1 BHK" },
                    { value: "2", label: "2 BHK" },
                    { value: "3", label: "3 BHK" },
                  ]}
                  value={bhkFilter}
                  onChange={(val) => setBhkFilter(val)}
                  clearable
                />

                <Select
                  label="Property Type"
                  placeholder="Any Type"
                  data={[
                    { value: "All", label: "Any Type" },
                    { value: "Apartment", label: "Apartment" },
                    { value: "Villa", label: "Villa" },
                    { value: "Independent House", label: "Independent House" },
                    { value: "Studio Apartment", label: "Studio Apartment" },
                  ]}
                  value={typeFilter}
                  onChange={(val) => setTypeFilter(val)}
                  clearable
                />

                <Select
                  label="Max Budget"
                  placeholder="Any Price"
                  data={[
                    { value: "All", label: "Any Price" },
                    { value: "20000", label: "Under ₹20,000" },
                    { value: "30000", label: "Under ₹30,000" },
                    { value: "50000", label: "Under ₹50,000" },
                  ]}
                  value={budgetFilter}
                  onChange={(val) => setBudgetFilter(val)}
                  clearable
                />

                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <Button
                    type="submit"
                    size="sm"
                    color="blue"
                    leftSection={<IconSearch size={18} />}
                    fullWidth
                  >
                    Search Homes
                  </Button>
                </div>
              </SimpleGrid>
            </form>
          </Card>
        </Container>
      </section>

      {/* Main Content Area */}
      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {/* Active Rental Banner for Logged-In Tenants */}
        {activeRental && (
          <Card
            shadow="sm"
            padding="lg"
            radius="md"
            withBorder
            mb="2rem"
            style={{
              background: "linear-gradient(135deg, #e6fcf5 0%, #c3fae8 100%)",
              borderColor: "#63e6be",
            }}
          >
            <Group justify="space-between" align="center">
              <Group gap="md">
                <ThemeIcon size={48} radius="xl" color="teal">
                  <IconKey size={26} />
                </ThemeIcon>
                <div>
                  <Group gap="xs">
                    <Badge color="teal" variant="filled">
                      Your Active Rental
                    </Badge>
                    <Text fw={700} size="md">
                      {activeRental.title}
                    </Text>
                  </Group>
                  <Text size="sm" c="dimmed">
                    📍 {activeRental.location} • ₹{activeRental.rent.toLocaleString()}/month
                  </Text>
                </div>
              </Group>

              <Group gap="xs">
                <Button
                  color="teal"
                  variant="light"
                  onClick={() => navigate("/inspection")}
                  leftSection={<IconClipboardCheck size={16} />}
                >
                  Move-in Inspection
                </Button>
                <Button
                  color="teal"
                  onClick={() => navigate("/my-rental")}
                  rightSection={<IconArrowRight size={16} />}
                >
                  Tenant Hub
                </Button>
              </Group>
            </Group>
          </Card>
        )}

        {/* Section Header */}
        <Group justify="space-between" align="flex-end" mb="xl">
          <div>
            <Title order={2} fw={800} c="dark.9">
              Featured Rental Properties
            </Title>
            <Text c="dimmed" size="md" mt={4}>
              Verified homes ready for immediate move-in with RentProof deposit protection.
            </Text>
          </div>

          <Button
            variant="subtle"
            rightSection={<IconArrowRight size={16} />}
            onClick={() => navigate("/properties")}
          >
            View All ({properties.length})
          </Button>
        </Group>

        {/* Property Grid */}
        {loading ? (
          <Center mih={260}>
            <Loader size="lg" />
          </Center>
        ) : properties.length === 0 ? (
          <Card shadow="xs" padding="xl" radius="md" withBorder ta="center" py={50}>
            <Stack align="center" gap="sm">
              <IconHome size={40} color="gray" />
              <Title order={3}>No properties match your search</Title>
              <Text c="dimmed" maw={400}>
                Try adjusting your location, BHK configuration, or price range filters.
              </Text>
              <Button
                variant="light"
                onClick={() => {
                  setLocationSearch("")
                  setBhkFilter(null)
                  setTypeFilter(null)
                  setBudgetFilter(null)
                  fetchProperties()
                }}
              >
                Reset Filters
              </Button>
            </Stack>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl">
            {properties.map((prop) => (
              <Card
                key={prop.id}
                shadow="sm"
                padding="0"
                radius="md"
                withBorder
                style={{
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  overflow: "hidden",
                }}
              >
                {/* Large Property Image */}
                <div style={{ position: "relative", height: 210, overflow: "hidden" }}>
                  <Image
                    src={prop.image_url}
                    alt={prop.title}
                    h={210}
                    w="100%"
                    fit="cover"
                    fallbackSrc="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
                  />
                  <Badge
                    color="green"
                    variant="filled"
                    size="sm"
                    style={{ position: "absolute", top: 12, right: 12 }}
                  >
                    Available
                  </Badge>

                  <Badge
                    color="dark"
                    variant="filled"
                    size="sm"
                    style={{ position: "absolute", bottom: 12, left: 12 }}
                  >
                    {prop.bedrooms} BHK • {prop.property_type}
                  </Badge>
                </div>

                {/* Property Content */}
                <Stack gap="xs" p="lg" style={{ flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <Group justify="space-between" align="baseline">
                      <Text fw={800} size="xl" c="blue.8">
                        ₹{prop.rent.toLocaleString()}
                        <Text component="span" size="xs" fw={500} c="dimmed">
                          {" "}
                          / month
                        </Text>
                      </Text>

                      <Badge color="gray" variant="light" size="xs">
                        {prop.furnishing_status}
                      </Badge>
                    </Group>

                    <Title order={3} size="h4" mt="xs" lineClamp={1}>
                      {prop.title}
                    </Title>

                    <Group gap={4} mt={4}>
                      <IconMapPin size={16} color="#868e96" />
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {prop.location}
                      </Text>
                    </Group>

                    <Group gap="md" mt="sm" py={6} style={{ borderTop: "1px solid #f1f3f5", borderBottom: "1px solid #f1f3f5" }}>
                      <Group gap={4}>
                        <IconBed size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {prop.bedrooms} Bedrooms
                        </Text>
                      </Group>
                      <Group gap={4}>
                        <IconBath size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {prop.bathrooms} Baths
                        </Text>
                      </Group>
                      <Group gap={4}>
                        <IconBuilding size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {prop.property_type}
                        </Text>
                      </Group>
                    </Group>

                    <Text size="xs" c="dimmed" mt="xs" lineClamp={2}>
                      {prop.description || "Spacious home in prime neighborhood with seamless transport connectivity."}
                    </Text>
                  </div>

                  <Button
                    color="blue"
                    fullWidth
                    mt="sm"
                    onClick={() => navigate(`/properties/${prop.id}`)}
                  >
                    View Details
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        )}

        {/* Why RentProof / Trust Pillars */}
        <section style={{ marginTop: "70px", padding: "50px 0 20px" }}>
          <Stack align="center" ta="center" gap="xs" mb="xl">
            <Badge color="blue" variant="light" size="lg">
              The RentProof Difference
            </Badge>
            <Title order={2} fw={800}>
              Why Rent Through RentProof?
            </Title>
            <Text c="dimmed" maw={600}>
              We eliminate traditional rental hassles with digital safeguards from move-in to maintenance.
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <ThemeIcon size={52} radius="md" color="teal" variant="light" mb="md">
                <IconClipboardCheck size={28} />
              </ThemeIcon>
              <Title order={3} size="h4">
                Digital Move-in Proof
              </Title>
              <Text size="sm" c="dimmed" mt="xs">
                Perform room-by-room condition checks with photo audits before moving in. Protect your security deposit with sealed digital proof.
              </Text>
            </Card>

            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <ThemeIcon size={52} radius="md" color="blue" variant="light" mb="md">
                <IconShieldCheck size={28} />
              </ThemeIcon>
              <Title order={3} size="h4">
                100% Verified Properties
              </Title>
              <Text size="sm" c="dimmed" mt="xs">
                Real photos, verified landlord listings, and accurate rent details. No surprises or misleading broker listings.
              </Text>
            </Card>

            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <ThemeIcon size={52} radius="md" color="orange" variant="light" mb="md">
                <IconTools size={28} />
              </ThemeIcon>
              <Title order={3} size="h4">
                On-Demand Maintenance
              </Title>
              <Text size="sm" c="dimmed" mt="xs">
                Raise maintenance requests for AC, plumbing, or electrical repairs in 1-click. Certified technicians assigned directly.
              </Text>
            </Card>
          </SimpleGrid>
        </section>
      </Container>

      <Footer />
    </div>
  )
}

export default Home
