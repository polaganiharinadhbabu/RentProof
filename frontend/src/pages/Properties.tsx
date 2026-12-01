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
  Loader,
  Center,
} from "@mantine/core"
import {
  IconMapPin,
  IconHome,
  IconBuilding,
  IconSearch,
  IconBed,
  IconBath,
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

function Properties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // Filter States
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
    } catch (error) {
      console.log("Failed to fetch properties:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()
  }, [])

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchProperties()
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {/* Header Title */}
        <Stack gap="xs" mb="lg">
          <Title order={1} fw={800}>
            Rental Property Catalog
          </Title>
          <Text c="dimmed" size="md">
            Browse verified rental homes in prime neighborhoods across Hyderabad.
          </Text>
        </Stack>

        {/* Filter Bar */}
        <Card shadow="sm" padding="md" radius="md" withBorder mb="xl" bg="white">
          <form onSubmit={handleFilterSubmit}>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 5 }} spacing="sm">
              <TextInput
                label="Search Location"
                placeholder="e.g. Madhapur, Gachibowli"
                leftSection={<IconMapPin size={16} />}
                value={locationSearch}
                onChange={(e) => setLocationSearch(e.currentTarget.value)}
              />

              <Select
                label="BHK Configuration"
                placeholder="Any BHK"
                data={[
                  { value: "All", label: "All BHK" },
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
                  { value: "All", label: "All Types" },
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
                label="Max Monthly Rent"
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
                  color="blue"
                  leftSection={<IconSearch size={16} />}
                  fullWidth
                >
                  Apply Filters
                </Button>
              </div>
            </SimpleGrid>
          </form>
        </Card>

        {/* Listings Result */}
        {loading ? (
          <Center mih={300}>
            <Loader size="lg" />
          </Center>
        ) : properties.length === 0 ? (
          <Card shadow="xs" padding="xl" radius="md" withBorder ta="center" py={60}>
            <Stack align="center" gap="sm">
              <IconHome size={46} color="gray" />
              <Title order={3}>No properties found</Title>
              <Text c="dimmed">
                No rental properties matched your filter criteria. Try expanding your search options.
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
                Reset All Filters
              </Button>
            </Stack>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl">
            {properties.map((property) => (
              <Card
                key={property.id}
                shadow="sm"
                padding="0"
                radius="md"
                withBorder
                style={{
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                {/* Photo */}
                <div style={{ position: "relative", height: 210, overflow: "hidden" }}>
                  <Image
                    src={property.image_url}
                    alt={property.title}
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
                    {property.status}
                  </Badge>

                  <Badge
                    color="dark"
                    variant="filled"
                    size="sm"
                    style={{ position: "absolute", bottom: 12, left: 12 }}
                  >
                    {property.bedrooms} BHK • {property.property_type}
                  </Badge>
                </div>

                {/* Details */}
                <Stack gap="xs" p="lg" style={{ flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <Group justify="space-between" align="baseline">
                      <Text fw={800} size="xl" c="blue.8">
                        ₹{property.rent.toLocaleString()}
                        <Text component="span" size="xs" fw={500} c="dimmed">
                          {" "}
                          / month
                        </Text>
                      </Text>

                      <Badge color="gray" variant="light" size="xs">
                        {property.furnishing_status}
                      </Badge>
                    </Group>

                    <Title order={3} size="h4" mt="xs" lineClamp={1}>
                      {property.title}
                    </Title>

                    <Group gap={4} mt={4}>
                      <IconMapPin size={16} color="#868e96" />
                      <Text size="sm" c="dimmed" lineClamp={1}>
                        {property.location}
                      </Text>
                    </Group>

                    <Group gap="md" mt="sm" py={6} style={{ borderTop: "1px solid #f1f3f5", borderBottom: "1px solid #f1f3f5" }}>
                      <Group gap={4}>
                        <IconBed size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {property.bedrooms} BHK
                        </Text>
                      </Group>
                      <Group gap={4}>
                        <IconBath size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {property.bathrooms} Baths
                        </Text>
                      </Group>
                      <Group gap={4}>
                        <IconBuilding size={16} color="#495057" />
                        <Text size="xs" fw={500}>
                          {property.property_type}
                        </Text>
                      </Group>
                    </Group>

                    <Text size="xs" c="dimmed" mt="xs" lineClamp={2}>
                      {property.description}
                    </Text>
                  </div>

                  <Button
                    color="blue"
                    fullWidth
                    mt="sm"
                    onClick={() => navigate(`/properties/${property.id}`)}
                  >
                    View Details
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Container>

      <Footer />
    </div>
  )
}

export default Properties