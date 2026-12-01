import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"
import {
  Alert,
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
  Loader,
  Center,
  ThemeIcon,
  Divider,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCalendar,
  IconHome,
  IconMapPin,
  IconBuilding,
  IconCheck,
  IconAlertCircle,
  IconBed,
  IconBath,
  IconShieldCheck,
  IconCar,
  IconLock,
  IconWifi,
  IconSparkles,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type PropertyImageItem = {
  id: number
  image_url: string
  room_category: string
  caption: string | null
}

type PropertyDetail = {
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
  images: PropertyImageItem[]
}

function PropertyDetails() {
  const { propertyId } = useParams()
  const navigate = useNavigate()

  const [property, setProperty] = useState<PropertyDetail | null>(null)
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState("")
  const [isSuccess, setIsSuccess] = useState(false)

  const token = localStorage.getItem("access_token")

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await axios.get(
          `https://rentproof-backend.onrender.com/properties/${propertyId}`
        )
        setProperty(response.data)
        setActiveImage(response.data.image_url)
      } catch (error) {
        console.log("Failed to fetch property:", error)
      }
    }

    fetchProperty()
  }, [propertyId])

  const handleRentalRequest = async () => {
    if (!token) {
      navigate("/login")
      return
    }

    setSubmitting(true)
    setMessage("")
    try {
      const response = await axios.post(
        "https://rentproof-backend.onrender.com/rental-requests/",
        { property_id: Number(propertyId) },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setIsSuccess(true)
      setMessage(
        response.data.message ||
          "Rental request submitted successfully! The owner/admin will review your request."
      )
    } catch (error: any) {
      console.log("Rental request failed:", error)
      setIsSuccess(false)
      const detail =
        error.response?.data?.detail || "Failed to submit rental request."
      setMessage(detail)
    } finally {
      setSubmitting(false)
    }
  }

  if (!property) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar />
        <Center style={{ flex: 1 }}>
          <Loader size="lg" />
        </Center>
        <Footer />
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {/* Back navigation */}
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate("/properties")}
          mb="md"
        >
          Back to Properties
        </Button>

        {message && (
          <Alert
            color={isSuccess ? "green" : "red"}
            icon={isSuccess ? <IconCheck size={18} /> : <IconAlertCircle size={18} />}
            mb="lg"
          >
            <Group justify="space-between">
              <Text>{message}</Text>
              {isSuccess && (
                <Button
                  size="xs"
                  variant="light"
                  color="green"
                  onClick={() => navigate("/my-rental")}
                >
                  View Rental Status in Hub
                </Button>
              )}
            </Group>
          </Alert>
        )}

        {/* Main Grid: Left is Gallery + Details, Right is Sticky Booking Action Box */}
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
          {/* Left 2 Cols: Gallery and Details */}
          <div style={{ gridColumn: "span 2" }}>
            <Stack gap="xl">
              {/* Photo Showcase Gallery */}
              <Card shadow="sm" padding="0" radius="md" withBorder style={{ overflow: "hidden" }}>
                <Image
                  src={activeImage || property.image_url}
                  alt={property.title}
                  h={380}
                  w="100%"
                  fit="cover"
                  fallbackSrc="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"
                />

                {/* Room Gallery Thumbnails */}
                {property.images && property.images.length > 0 && (
                  <div style={{ padding: "16px", backgroundColor: "#ffffff" }}>
                    <Text size="xs" fw={700} c="dimmed" tt="uppercase" lts={1} mb="xs">
                      Property Room Gallery ({property.images.length} Photos)
                    </Text>
                    <Group gap="xs">
                      {property.images.map((img, idx) => (
                        <div
                          key={idx}
                          onClick={() => setActiveImage(img.image_url)}
                          style={{
                            cursor: "pointer",
                            borderRadius: "6px",
                            overflow: "hidden",
                            border:
                              activeImage === img.image_url
                                ? "2px solid #1c7ed6"
                                : "2px solid transparent",
                            opacity: activeImage === img.image_url ? 1 : 0.75,
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Image
                            src={img.image_url}
                            alt={img.room_category}
                            w={75}
                            h={55}
                            fit="cover"
                          />
                        </div>
                      ))}
                    </Group>
                  </div>
                )}
              </Card>

              {/* Property Overview */}
              <Card shadow="sm" padding="xl" radius="md" withBorder bg="white">
                <Stack gap="md">
                  <Group justify="space-between" align="flex-start">
                    <div>
                      <Title order={1} size="h2" fw={800}>
                        {property.title}
                      </Title>
                      <Group gap={6} mt={4}>
                        <IconMapPin size={18} color="#868e96" />
                        <Text size="md" c="dimmed">
                          {property.location}
                        </Text>
                      </Group>
                    </div>

                    <Badge
                      color={property.status === "available" ? "green" : "gray"}
                      size="lg"
                      variant="light"
                    >
                      {property.status.toUpperCase()}
                    </Badge>
                  </Group>

                  {/* Highlights Bar */}
                  <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" py="sm" style={{ borderTop: "1px solid #f1f3f5", borderBottom: "1px solid #f1f3f5" }}>
                    <Group gap="xs">
                      <ThemeIcon size={40} radius="md" color="blue" variant="light">
                        <IconBed size={22} />
                      </ThemeIcon>
                      <div>
                        <Text size="xs" c="dimmed">Bedrooms</Text>
                        <Text fw={700}>{property.bedrooms} BHK</Text>
                      </div>
                    </Group>

                    <Group gap="xs">
                      <ThemeIcon size={40} radius="md" color="teal" variant="light">
                        <IconBath size={22} />
                      </ThemeIcon>
                      <div>
                        <Text size="xs" c="dimmed">Bathrooms</Text>
                        <Text fw={700}>{property.bathrooms} Baths</Text>
                      </div>
                    </Group>

                    <Group gap="xs">
                      <ThemeIcon size={40} radius="md" color="violet" variant="light">
                        <IconBuilding size={22} />
                      </ThemeIcon>
                      <div>
                        <Text size="xs" c="dimmed">Type</Text>
                        <Text fw={700}>{property.property_type}</Text>
                      </div>
                    </Group>

                    <Group gap="xs">
                      <ThemeIcon size={40} radius="md" color="orange" variant="light">
                        <IconCalendar size={22} />
                      </ThemeIcon>
                      <div>
                        <Text size="xs" c="dimmed">Available From</Text>
                        <Text fw={700}>
                          {new Date(property.available_from).toLocaleDateString()}
                        </Text>
                      </div>
                    </Group>
                  </SimpleGrid>

                  {/* Description */}
                  <div>
                    <Title order={3} size="h4" mb="xs">
                      About this Property
                    </Title>
                    <Text size="sm" c="gray.7" lh={1.6}>
                      {property.description ||
                        "A wonderfully designed home featuring ample natural light, high-quality finishes, and easy access to shopping centers, tech hubs, and major transit routes."}
                    </Text>
                  </div>

                  <Divider my="sm" />

                  {/* Verified Amenities */}
                  <div>
                    <Title order={3} size="h4" mb="sm">
                      Verified Features & Amenities
                    </Title>
                    <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                      <Group gap="xs">
                        <IconShieldCheck size={18} color="#228be6" />
                        <Text size="sm">24/7 Security Guard</Text>
                      </Group>
                      <Group gap="xs">
                        <IconCar size={18} color="#228be6" />
                        <Text size="sm">Covered Parking</Text>
                      </Group>
                      <Group gap="xs">
                        <IconLock size={18} color="#228be6" />
                        <Text size="sm">Digital Move-in Audit</Text>
                      </Group>
                      <Group gap="xs">
                        <IconWifi size={18} color="#228be6" />
                        <Text size="sm">High Speed WiFi Ready</Text>
                      </Group>
                      <Group gap="xs">
                        <IconSparkles size={18} color="#228be6" />
                        <Text size="sm">Power Backup</Text>
                      </Group>
                      <Group gap="xs">
                        <IconHome size={18} color="#228be6" />
                        <Text size="sm">{property.furnishing_status}</Text>
                      </Group>
                    </SimpleGrid>
                  </div>
                </Stack>
              </Card>
            </Stack>
          </div>

          {/* Right Column: Sticky Rent Request Card */}
          <div>
            <Card
              shadow="md"
              padding="xl"
              radius="md"
              withBorder
              bg="white"
              style={{ position: "sticky", top: 90 }}
            >
              <Stack gap="md">
                <Text size="xs" fw={700} c="dimmed" tt="uppercase" lts={1}>
                  Monthly Rental Rate
                </Text>

                <Group align="baseline">
                  <Text fw={900} size="32px" c="blue.8">
                    ₹{property.rent.toLocaleString()}
                  </Text>
                  <Text size="sm" c="dimmed">
                    / month
                  </Text>
                </Group>

                <Card padding="sm" radius="sm" bg="gray.0" withBorder>
                  <Stack gap={6}>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">Monthly Rent</Text>
                      <Text size="xs" fw={600}>₹{property.rent.toLocaleString()}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">Security Deposit (2 Months)</Text>
                      <Text size="xs" fw={600}>₹{(property.rent * 2).toLocaleString()}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">Move-In Inspection</Text>
                      <Badge color="green" variant="light" size="xs">Included Free</Badge>
                    </Group>
                  </Stack>
                </Card>

                {token ? (
                  <Button
                    size="lg"
                    color="blue"
                    fullWidth
                    loading={submitting}
                    disabled={property.status !== "available" || isSuccess}
                    onClick={handleRentalRequest}
                  >
                    {isSuccess ? "Rental Request Submitted" : "Request to Rent"}
                  </Button>
                ) : (
                  <Stack gap="xs">
                    <Alert color="blue" icon={<IconAlertCircle size={18} />}>
                      Sign in to your RentProof account to request this rental home.
                    </Alert>
                    <Button
                      size="md"
                      color="blue"
                      fullWidth
                      onClick={() => navigate("/login")}
                    >
                      Sign In to Request
                    </Button>
                    <Button
                      size="md"
                      variant="light"
                      fullWidth
                      onClick={() => navigate("/register")}
                    >
                      Create Account
                    </Button>
                  </Stack>
                )}

                <Group gap="xs" justify="center" mt="xs">
                  <IconShieldCheck size={16} color="#40c057" />
                  <Text size="xs" c="dimmed">
                    Protected by RentProof Move-In Guarantee
                  </Text>
                </Group>
              </Stack>
            </Card>
          </div>
        </SimpleGrid>
      </Container>

      <Footer />
    </div>
  )
}

export default PropertyDetails