import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Alert,
  AppShell,
  Badge,
  Burger,
  Button,
  Card,
  Container,
  Group,
  Image,
  Modal,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import {
  IconAlertCircle,
  IconCalendar,
  IconCheck,
  IconClock,
  IconHome,
  IconLogout,
  IconMapPin,
  IconPlayerPlay,
  IconBriefcase,
  IconTools,
  IconCamera,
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

type MaintenanceJob = {
  id: number
  tenant_id: number
  tenant_name: string
  property_id: number
  property_title: string
  property_location: string
  service_id: number | null
  service_name: string
  provider_id: number | null
  provider_name: string
  category: string
  description: string
  status: string
  image_url: string | null
  repair_image_url: string | null
  created_at: string
}

function ProviderDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [maintenanceJobs, setMaintenanceJobs] = useState<MaintenanceJob[]>([])
  const [message, setMessage] = useState("")

  // Photo Upload Modal
  const [uploadOpened, { open: openUpload, close: closeUpload }] = useDisclosure(false)
  const [selectedJob, setSelectedJob] = useState<MaintenanceJob | null>(null)
  const [repairPhoto, setRepairPhoto] = useState<File | null>(null)
  const [repairPhotoPreview, setRepairPhotoPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const [opened, { toggle }] = useDisclosure()
  const navigate = useNavigate()

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("access_token")
      if (!token) {
        navigate("/")
        return
      }

      // 1. Fetch regular service bookings
      const bookingsRes = await axios.get("https://rentproof-backend.onrender.com/bookings/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      setBookings(bookingsRes.data)

      // 2. Fetch maintenance jobs assigned to this provider
      const maintenanceRes = await axios.get("https://rentproof-backend.onrender.com/maintenance/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      setMaintenanceJobs(maintenanceRes.data)
    } catch (error) {
      console.log("Failed to fetch provider data:", error)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const updateBookingStatus = async (bookingId: number, action: string) => {
    try {
      const token = localStorage.getItem("access_token")
      await axios.put(
        `https://rentproof-backend.onrender.com/bookings/${bookingId}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setMessage(`Booking ${action} successful!`)
      fetchDashboardData()
    } catch (error) {
      console.log("Booking update failed:", error)
      setMessage(`Failed to ${action} booking.`)
    }
  }

  const updateMaintenanceStatus = async (jobId: number, action: string) => {
    try {
      const token = localStorage.getItem("access_token")
      await axios.put(
        `https://rentproof-backend.onrender.com/maintenance/${jobId}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setMessage(`Maintenance job ${action} successful!`)
      fetchDashboardData()
    } catch (error) {
      console.log("Maintenance update failed:", error)
      setMessage(`Failed to ${action} maintenance job.`)
    }
  }

  const handleOpenPhotoUpload = (job: MaintenanceJob) => {
    setSelectedJob(job)
    setRepairPhoto(null)
    setRepairPhotoPreview(null)
    openUpload()
  }

  const handleUploadRepairPhoto = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedJob || !repairPhoto) return

    setUploading(true)
    try {
      const token = localStorage.getItem("access_token")
      const formData = new FormData()
      formData.append("photo", repairPhoto)

      await axios.post(
        `https://rentproof-backend.onrender.com/maintenance/${selectedJob.id}/upload-repair-photo`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      )

      setMessage("Repair photo uploaded successfully!")
      closeUpload()
      fetchDashboardData()
    } catch (err) {
      console.error("Repair photo upload failed:", err)
      setMessage("Failed to upload repair photo.")
    } finally {
      setUploading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("access_token")
    navigate("/")
  }

  const getStatusColor = (status: string) => {
    if (status === "completed") return "green"
    if (status === "in_progress") return "blue"
    if (status === "accepted" || status === "assigned") return "cyan"
    if (status === "pending") return "yellow"
    return "gray"
  }

  const allItems = [...bookings, ...maintenanceJobs]
  const pendingCount = allItems.filter((i) => i.status === "pending" || i.status === "assigned").length
  const activeCount = allItems.filter(
    (i) => i.status === "accepted" || i.status === "in_progress"
  ).length
  const completedCount = allItems.filter((i) => i.status === "completed").length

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

          <Badge color="blue" size="lg" variant="light">
            Service Provider Portal
          </Badge>
        </Group>
      </AppShell.Header>

      {/* Sidebar */}
      <AppShell.Navbar p="md">
        <Stack gap="sm">
          <Button
            variant="light"
            leftSection={<IconHome size={18} />}
            fullWidth
          >
            Dashboard
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconTools size={18} />}
            fullWidth
          >
            Maintenance Jobs
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconBriefcase size={18} />}
            fullWidth
          >
            Service Bookings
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
        <Container size="xl">
          <Stack gap="xl">
            {/* Welcome */}
            <div>
              <Title order={1}>Welcome back, Provider 👋</Title>
              <Text c="dimmed" mt="xs">
                Manage your assigned property maintenance repairs and on-demand service bookings.
              </Text>
            </div>

            {/* Message Alert */}
            {message && (
              <Alert
                color={message.includes("successful") ? "green" : "red"}
                icon={
                  message.includes("successful") ? (
                    <IconCheck size={18} />
                  ) : (
                    <IconAlertCircle size={18} />
                  )
                }
              >
                {message}
              </Alert>
            )}

            {/* Statistics */}
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group>
                  <IconClock size={30} color="orange" />
                  <div>
                    <Text size="sm" c="dimmed">
                      Pending Requests
                    </Text>
                    <Title order={2}>{pendingCount}</Title>
                  </div>
                </Group>
              </Card>

              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group>
                  <IconPlayerPlay size={30} color="blue" />
                  <div>
                    <Text size="sm" c="dimmed">
                      Active Jobs
                    </Text>
                    <Title order={2}>{activeCount}</Title>
                  </div>
                </Group>
              </Card>

              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group>
                  <IconCheck size={30} color="green" />
                  <div>
                    <Text size="sm" c="dimmed">
                      Completed Jobs
                    </Text>
                    <Title order={2}>{completedCount}</Title>
                  </div>
                </Group>
              </Card>
            </SimpleGrid>

            {/* Tabs for Maintenance vs Service Bookings */}
            <Tabs defaultValue="maintenance">
              <Tabs.List mb="lg">
                <Tabs.Tab
                  value="maintenance"
                  leftSection={<IconTools size={16} />}
                >
                  Property Maintenance Jobs ({maintenanceJobs.length})
                </Tabs.Tab>
                <Tabs.Tab
                  value="bookings"
                  leftSection={<IconBriefcase size={16} />}
                >
                  Service Bookings ({bookings.length})
                </Tabs.Tab>
              </Tabs.List>

              {/* Maintenance Tab */}
              <Tabs.Panel value="maintenance">
                {maintenanceJobs.length === 0 ? (
                  <Card shadow="sm" padding="xl" radius="md" withBorder ta="center">
                    <Text c="dimmed">No property maintenance jobs assigned yet.</Text>
                  </Card>
                ) : (
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
                    {maintenanceJobs.map((job) => (
                      <Card
                        key={job.id}
                        shadow="sm"
                        padding="lg"
                        radius="md"
                        withBorder
                      >
                        <Stack gap="md">
                          <Group justify="space-between" align="flex-start">
                            <div>
                              <Title order={3}>Maintenance #{job.id}</Title>
                              <Text fw={600} c="blue" size="sm">
                                {job.category}
                              </Text>
                            </div>
                            <Badge
                              color={getStatusColor(job.status)}
                              variant="light"
                            >
                              {job.status.replace("_", " ").toUpperCase()}
                            </Badge>
                          </Group>

                          <div>
                            <Text size="xs" c="dimmed">Property & Tenant</Text>
                            <Text fw={500}>{job.property_title}</Text>
                            <Text size="xs" c="dimmed">📍 {job.property_location}</Text>
                            <Text size="xs" c="dimmed">Tenant: {job.tenant_name}</Text>
                          </div>

                          <div>
                            <Text size="xs" c="dimmed">Issue Description</Text>
                            <Text size="sm">{job.description}</Text>
                          </div>

                          {/* Photos Section */}
                          <Group gap="md">
                            {job.image_url && (
                              <div style={{ flex: 1 }}>
                                <Text size="xs" c="dimmed" mb={2}>
                                  Tenant Issue Photo
                                </Text>
                                <Image
                                  src={job.image_url}
                                  alt="Tenant Photo"
                                  h={100}
                                  radius="sm"
                                  fit="cover"
                                />
                              </div>
                            )}

                            {job.repair_image_url && (
                              <div style={{ flex: 1 }}>
                                <Text size="xs" c="dimmed" mb={2}>
                                  Your Repair Photo
                                </Text>
                                <Image
                                  src={job.repair_image_url}
                                  alt="Repair Photo"
                                  h={100}
                                  radius="sm"
                                  fit="cover"
                                />
                              </div>
                            )}
                          </Group>

                          {/* Action Buttons */}
                          {(job.status === "pending" || job.status === "assigned") && (
                            <Group grow>
                              <Button
                                color="green"
                                onClick={() => updateMaintenanceStatus(job.id, "accept")}
                              >
                                Accept Job
                              </Button>
                              <Button
                                color="red"
                                variant="light"
                                onClick={() => updateMaintenanceStatus(job.id, "reject")}
                              >
                                Decline
                              </Button>
                            </Group>
                          )}


                          {job.status === "accepted" && (
                            <Button
                              color="blue"
                              leftSection={<IconPlayerPlay size={18} />}
                              onClick={() => updateMaintenanceStatus(job.id, "start")}
                              fullWidth
                            >
                              Start Repair Work
                            </Button>
                          )}

                          {job.status === "in_progress" && (
                            <Stack gap="xs">
                              <Button
                                variant="light"
                                leftSection={<IconCamera size={18} />}
                                onClick={() => handleOpenPhotoUpload(job)}
                                fullWidth
                              >
                                {job.repair_image_url ? "Update Repair Photo" : "Upload Repair Photo"}
                              </Button>

                              <Button
                                color="green"
                                leftSection={<IconCheck size={18} />}
                                onClick={() => updateMaintenanceStatus(job.id, "complete")}
                                fullWidth
                              >
                                Complete Job
                              </Button>
                            </Stack>
                          )}

                          {job.status === "completed" && (
                            <Badge color="green" variant="light" size="lg" fullWidth>
                              Job Completed Successfully
                            </Badge>
                          )}
                        </Stack>
                      </Card>
                    ))}
                  </SimpleGrid>
                )}
              </Tabs.Panel>

              {/* Bookings Tab */}
              <Tabs.Panel value="bookings">
                {bookings.length === 0 ? (
                  <Card shadow="sm" padding="xl" radius="md" withBorder ta="center">
                    <Text c="dimmed">No direct service bookings assigned.</Text>
                  </Card>
                ) : (
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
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
                            <Title order={3}>Booking #{booking.id}</Title>
                            <Badge
                              color={getStatusColor(booking.status)}
                              variant="light"
                            >
                              {booking.status.replace("_", " ")}
                            </Badge>
                          </Group>

                          <Text>
                            <strong>Customer:</strong> #{booking.customer_id}
                          </Text>

                          <Text>
                            <strong>Service:</strong> #{booking.service_id}
                          </Text>

                          <Group gap="xs">
                            <IconMapPin size={18} />
                            <Text size="sm">{booking.address}</Text>
                          </Group>

                          <Group gap="xs">
                            <IconCalendar size={18} />
                            <Text size="sm">
                              {new Date(booking.scheduled_date).toLocaleString()}
                            </Text>
                          </Group>

                          {/* Actions */}
                          {booking.status === "pending" && (
                            <Button
                              onClick={() => updateBookingStatus(booking.id, "accept")}
                              fullWidth
                            >
                              Accept Booking
                            </Button>
                          )}

                          {booking.status === "accepted" && (
                            <Button
                              color="blue"
                              leftSection={<IconPlayerPlay size={18} />}
                              onClick={() => updateBookingStatus(booking.id, "start")}
                              fullWidth
                            >
                              Start Job
                            </Button>
                          )}

                          {booking.status === "in_progress" && (
                            <Button
                              color="green"
                              leftSection={<IconCheck size={18} />}
                              onClick={() => updateBookingStatus(booking.id, "complete")}
                              fullWidth
                            >
                              Complete Job
                            </Button>
                          )}

                          {booking.status === "completed" && (
                            <Badge
                              color="green"
                              variant="light"
                              size="lg"
                              fullWidth
                            >
                              Job Completed
                            </Badge>
                          )}
                        </Stack>
                      </Card>
                    ))}
                  </SimpleGrid>
                )}
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Container>
      </AppShell.Main>

      {/* Repair Photo Upload Modal */}
      <Modal
        opened={uploadOpened}
        onClose={closeUpload}
        title="Upload Completed Repair Photo"
        centered
      >
        {selectedJob && (
          <form onSubmit={handleUploadRepairPhoto}>
            <Stack gap="md">
              <Text size="sm">
                Upload proof of completed repair work for{" "}
                <strong>{selectedJob.category}</strong> at{" "}
                <strong>{selectedJob.property_title}</strong>.
              </Text>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const file = e.target.files[0]
                    setRepairPhoto(file)
                    setRepairPhotoPreview(URL.createObjectURL(file))
                  }
                }}
                required
              />

              {repairPhotoPreview && (
                <Image
                  src={repairPhotoPreview}
                  alt="Repair preview"
                  h={160}
                  radius="md"
                  fit="cover"
                />
              )}

              <Button
                type="submit"
                loading={uploading}
                leftSection={<IconCamera size={18} />}
                fullWidth
              >
                Upload Photo
              </Button>
            </Stack>
          </form>
        )}
      </Modal>
    </AppShell>
  )
}

export default ProviderDashboard