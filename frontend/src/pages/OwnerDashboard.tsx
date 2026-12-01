import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Alert,
  Badge,
  Button,
  Card,
  Container,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Tabs,
  Text,
  TextInput,
  Textarea,
  NumberInput,
  Title,
  ThemeIcon,
  Image,
  Divider,
  Loader,
  Center,
  Radio,
} from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import {
  IconPlus,
  IconCheck,
  IconX,
  IconAlertCircle,
  IconTools,
  IconUser,
  IconMail,
  IconHome,
  IconEdit,
  IconTrash,
  IconClock,
  IconShieldCheck,
  IconBuildingSkyscraper,
} from "@tabler/icons-react"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

type PropertyItem = {
  id: number
  owner_id: number | null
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
  has_active_tenant: boolean
}

type RentalRequestItem = {
  id: number
  tenant_id: number
  tenant_name: string
  tenant_email: string
  property_id: number
  property_title: string
  property_location: string
  property_rent: number
  status: string
  rejection_reason?: string | null
  created_at: string
}

type MaintenanceItem = {
  id: number
  tenant_id: number
  tenant_name: string
  property_id: number
  property_title: string
  property_location: string
  category: string
  description: string
  status: string
  image_url: string | null
  repair_image_url: string | null
  created_at: string
}

function OwnerDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem("access_token")

  const [loading, setLoading] = useState(true)
  const [properties, setProperties] = useState<PropertyItem[]>([])
  const [rentalRequests, setRentalRequests] = useState<RentalRequestItem[]>([])
  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>([])
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("success")

  // Filter state for rental requests
  const [requestFilter, setRequestFilter] = useState<string>("all")

  // Add Property Modal
  const [addOpened, { open: openAdd, close: closeAdd }] = useDisclosure(false)
  const [newTitle, setNewTitle] = useState("")
  const [newLocation, setNewLocation] = useState("")
  const [newType, setNewType] = useState("Apartment")
  const [newRent, setNewRent] = useState<number>(25000)
  const [newBedrooms, setNewBedrooms] = useState<number>(2)
  const [newBathrooms, setNewBathrooms] = useState<number>(2)
  const [newAvailableDate, setNewAvailableDate] = useState(new Date().toISOString().split("T")[0])
  const [newFurnishing, setNewFurnishing] = useState("Semi-Furnished")
  const [newDescription, setNewDescription] = useState("")
  const [newImageUrl, setNewImageUrl] = useState("")
  const [savingProperty, setSavingProperty] = useState(false)

  // Edit Property Modal
  const [editOpened, { open: openEdit, close: closeEdit }] = useDisclosure(false)
  const [editingProp, setEditingProp] = useState<PropertyItem | null>(null)
  const [editRent, setEditRent] = useState<number>(0)
  const [editDescription, setEditDescription] = useState("")
  const [editStatus, setEditStatus] = useState("available")
  const [updatingProperty, setUpdatingProperty] = useState(false)

  // Reject Request Modal
  const [rejectOpened, { open: openReject, close: closeReject }] = useDisclosure(false)
  const [selectedRequest, setSelectedRequest] = useState<RentalRequestItem | null>(null)
  const [rejectionReasonChoice, setRejectionReasonChoice] = useState("Property is no longer available")
  const [customRejectionReason, setCustomRejectionReason] = useState("")
  const [submittingReject, setSubmittingReject] = useState(false)

  // Accept Confirmation Modal
  const [acceptOpened, { open: openAccept, close: closeAccept }] = useDisclosure(false)
  const [submittingAccept, setSubmittingAccept] = useState(false)

  const fetchDashboardData = async () => {
    if (!token) {
      navigate("/login")
      return
    }

    try {
      const [propsRes, reqsRes, maintRes] = await Promise.all([
        axios.get("https://rentproof-backend.onrender.com/properties/my-properties", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("https://rentproof-backend.onrender.com/rental-requests/", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("https://rentproof-backend.onrender.com/maintenance/", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      setProperties(propsRes.data || [])
      setRentalRequests(reqsRes.data || [])
      setMaintenanceItems(maintRes.data || [])
    } catch (err: any) {
      console.error("Owner dashboard fetch error:", err)
      if (err.response?.status === 403) {
        setMessage("Access denied: You must be an owner or administrator to view this portal.")
        setMessageType("error")
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProperty(true)
    setMessage("")

    try {
      await axios.post(
        "https://rentproof-backend.onrender.com/properties/",
        {
          title: newTitle,
          location: newLocation,
          property_type: newType,
          rent: Number(newRent),
          bedrooms: Number(newBedrooms),
          bathrooms: Number(newBathrooms),
          available_from: newAvailableDate,
          furnishing_status: newFurnishing,
          description: newDescription,
          image_url: newImageUrl || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setMessage("Property created successfully! It is now published in the marketplace.")
      setMessageType("success")
      closeAdd()
      // Reset form
      setNewTitle("")
      setNewLocation("")
      setNewDescription("")
      setNewImageUrl("")
      fetchDashboardData()
    } catch (err: any) {
      const detail = err.response?.data?.detail || "Failed to create property."
      setMessage(detail)
      setMessageType("error")
    } finally {
      setSavingProperty(false)
    }
  }

  const handleOpenEdit = (prop: PropertyItem) => {
    setEditingProp(prop)
    setEditRent(prop.rent)
    setEditDescription(prop.description || "")
    setEditStatus(prop.status)
    openEdit()
  }

  const handleUpdateProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProp) return

    setUpdatingProperty(true)
    try {
      await axios.put(
        `https://rentproof-backend.onrender.com/properties/${editingProp.id}`,
        {
          rent: Number(editRent),
          description: editDescription,
          status: editStatus,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setMessage("Property details updated successfully.")
      setMessageType("success")
      closeEdit()
      fetchDashboardData()
    } catch (err: any) {
      const detail = err.response?.data?.detail || "Failed to update property."
      setMessage(detail)
      setMessageType("error")
    } finally {
      setUpdatingProperty(false)
    }
  }

  const handleDeleteProperty = async (propId: number) => {
    if (!window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
      return
    }

    try {
      await axios.delete(`https://rentproof-backend.onrender.com/properties/${propId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setMessage("Property deleted successfully.")
      setMessageType("success")
      fetchDashboardData()
    } catch (err: any) {
      const detail = err.response?.data?.detail || "Failed to delete property."
      setMessage(detail)
      setMessageType("error")
    }
  }

  const handleOpenApprove = (req: RentalRequestItem) => {
    setSelectedRequest(req)
    openAccept()
  }

  const handleConfirmApprove = async () => {
    if (!selectedRequest) return
    setSubmittingAccept(true)

    try {
      await axios.put(
        `https://rentproof-backend.onrender.com/rental-requests/${selectedRequest.id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setMessage(`Rental request from ${selectedRequest.tenant_name} approved! The property is now marked as Rented.`)
      setMessageType("success")
      closeAccept()
      fetchDashboardData()
    } catch (err: any) {
      const detail = err.response?.data?.detail || "Failed to approve rental request."
      setMessage(detail)
      setMessageType("error")
    } finally {
      setSubmittingAccept(false)
    }
  }

  const handleOpenReject = (req: RentalRequestItem) => {
    setSelectedRequest(req)
    setRejectionReasonChoice("Property is no longer available")
    setCustomRejectionReason("")
    openReject()
  }

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRequest) return

    const reason =
      rejectionReasonChoice === "Other"
        ? customRejectionReason.trim()
        : rejectionReasonChoice

    if (!reason) {
      alert("A rejection reason is mandatory.")
      return
    }

    setSubmittingReject(true)

    try {
      await axios.put(
        `https://rentproof-backend.onrender.com/rental-requests/${selectedRequest.id}/reject`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setMessage(`Rental request rejected. Reason notified to ${selectedRequest.tenant_name}.`)
      setMessageType("success")
      closeReject()
      fetchDashboardData()
    } catch (err: any) {
      const detail = err.response?.data?.detail || "Failed to reject rental request."
      setMessage(detail)
      setMessageType("error")
    } finally {
      setSubmittingReject(false)
    }
  }

  const pendingRequests = rentalRequests.filter((r) => r.status === "pending")
  const approvedRequests = rentalRequests.filter((r) => r.status === "approved")
  const rejectedRequests = rentalRequests.filter((r) => r.status === "rejected")

  const filteredRequests =
    requestFilter === "pending"
      ? pendingRequests
      : requestFilter === "approved"
      ? approvedRequests
      : requestFilter === "rejected"
      ? rejectedRequests
      : rentalRequests

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8f9fa" }}>
      <Navbar />

      <Container size="xl" py="xl" style={{ flex: 1 }}>
        {/* Header Banner */}
        <Group justify="space-between" align="center" mb="lg">
          <div>
            <Title order={1} size="h2" c="indigo.9">
              Owner & Landlord Portal
            </Title>
            <Text c="dimmed" size="sm">
              Manage your real estate listings, screen applicant requests, and track property maintenance.
            </Text>
          </div>

          <Button
            color="indigo"
            size="md"
            leftSection={<IconPlus size={18} />}
            onClick={openAdd}
          >
            Add New Property
          </Button>
        </Group>

        {message && (
          <Alert
            color={messageType === "success" ? "green" : "red"}
            icon={messageType === "success" ? <IconCheck size={18} /> : <IconAlertCircle size={18} />}
            mb="lg"
            withCloseButton
            onClose={() => setMessage("")}
          >
            {message}
          </Alert>
        )}

        {loading ? (
          <Center py={80}>
            <Loader size="xl" color="indigo" />
          </Center>
        ) : (
          <Tabs defaultValue="overview" color="indigo">
            <Tabs.List mb="lg">
              <Tabs.Tab value="overview" leftSection={<IconBuildingSkyscraper size={16} />}>
                Overview
              </Tabs.Tab>
              <Tabs.Tab value="properties" leftSection={<IconHome size={16} />}>
                My Properties ({properties.length})
              </Tabs.Tab>
              <Tabs.Tab value="requests" leftSection={<IconUser size={16} />}>
                Rental Applications ({pendingRequests.length} Pending)
              </Tabs.Tab>
              <Tabs.Tab value="maintenance" leftSection={<IconTools size={16} />}>
                Maintenance ({maintenanceItems.length})
              </Tabs.Tab>
            </Tabs.List>

            {/* TAB 1: OVERVIEW */}
            <Tabs.Panel value="overview">
              <Stack gap="lg">
                <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
                  <Card shadow="xs" padding="lg" radius="md" withBorder bg="white">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                        Properties Owned
                      </Text>
                      <ThemeIcon color="indigo" variant="light" size="lg" radius="md">
                        <IconHome size={20} />
                      </ThemeIcon>
                    </Group>
                    <Title order={2} mt="xs">
                      {properties.length}
                    </Title>
                    <Text size="xs" c="dimmed" mt={4}>
                      {properties.filter((p) => p.status === "available").length} Available for rent
                    </Text>
                  </Card>

                  <Card shadow="xs" padding="lg" radius="md" withBorder bg="white">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                        Rented Properties
                      </Text>
                      <ThemeIcon color="teal" variant="light" size="lg" radius="md">
                        <IconShieldCheck size={20} />
                      </ThemeIcon>
                    </Group>
                    <Title order={2} mt="xs">
                      {properties.filter((p) => p.status === "rented").length}
                    </Title>
                    <Text size="xs" c="dimmed" mt={4}>
                      Generating monthly rental yield
                    </Text>
                  </Card>

                  <Card shadow="xs" padding="lg" radius="md" withBorder bg="white">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                        Pending Applications
                      </Text>
                      <ThemeIcon color="yellow" variant="light" size="lg" radius="md">
                        <IconClock size={20} />
                      </ThemeIcon>
                    </Group>
                    <Title order={2} mt="xs" c={pendingRequests.length > 0 ? "orange" : undefined}>
                      {pendingRequests.length}
                    </Title>
                    <Text size="xs" c="dimmed" mt={4}>
                      Awaiting your decision
                    </Text>
                  </Card>

                  <Card shadow="xs" padding="lg" radius="md" withBorder bg="white">
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed" fw={700} tt="uppercase">
                        Maintenance Tickets
                      </Text>
                      <ThemeIcon color="blue" variant="light" size="lg" radius="md">
                        <IconTools size={20} />
                      </ThemeIcon>
                    </Group>
                    <Title order={2} mt="xs">
                      {maintenanceItems.length}
                    </Title>
                    <Text size="xs" c="dimmed" mt={4}>
                      Reported by your active tenants
                    </Text>
                  </Card>
                </SimpleGrid>

                {/* Quick Action Banner */}
                {pendingRequests.length > 0 && (
                  <Alert
                    color="yellow"
                    title={`Action Required: You have ${pendingRequests.length} pending applicant request(s)!`}
                    icon={<IconAlertCircle size={20} />}
                  >
                    <Text size="sm">
                      Review applicant backgrounds and accept or reject pending leases to keep properties occupied.
                    </Text>
                  </Alert>
                )}
              </Stack>
            </Tabs.Panel>

            {/* TAB 2: MY PROPERTIES */}
            <Tabs.Panel value="properties">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={600} size="lg">
                    Published Properties ({properties.length})
                  </Text>
                  <Button
                    color="indigo"
                    size="sm"
                    leftSection={<IconPlus size={16} />}
                    onClick={openAdd}
                  >
                    Add Property
                  </Button>
                </Group>

                {properties.length === 0 ? (
                  <Card padding="xl" radius="md" withBorder ta="center" py={60} bg="white">
                    <Stack align="center" gap="sm">
                      <ThemeIcon size={56} radius="xl" color="indigo" variant="light">
                        <IconHome size={30} />
                      </ThemeIcon>
                      <Title order={3}>No properties listed yet</Title>
                      <Text c="dimmed" size="sm" maw={400}>
                        Add your first apartment, flat, or villa to start receiving tenant applications.
                      </Text>
                      <Button color="indigo" mt="sm" onClick={openAdd} leftSection={<IconPlus size={16} />}>
                        Add Property Now
                      </Button>
                    </Stack>
                  </Card>
                ) : (
                  <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="md">
                    {properties.map((prop) => (
                      <Card key={prop.id} shadow="sm" padding="md" radius="md" withBorder bg="white">
                        <Card.Section>
                          <Image
                            src={prop.image_url || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"}
                            height={180}
                            alt={prop.title}
                            fallbackSrc="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
                          />
                        </Card.Section>

                        <Group justify="space-between" mt="md">
                          <Text fw={700} lineClamp={1}>
                            {prop.title}
                          </Text>
                          <Badge color={prop.status === "available" ? "teal" : "blue"} variant="light">
                            {prop.status.toUpperCase()}
                          </Badge>
                        </Group>

                        <Text size="xs" c="dimmed" mt={2}>
                          📍 {prop.location}
                        </Text>

                        <Group gap="xs" mt="xs">
                          <Badge size="xs" variant="outline" color="gray">
                            {prop.bedrooms} BHK
                          </Badge>
                          <Badge size="xs" variant="outline" color="gray">
                            {prop.furnishing_status}
                          </Badge>
                          <Badge size="xs" variant="outline" color="gray">
                            {prop.property_type}
                          </Badge>
                        </Group>

                        <Text size="md" fw={800} c="indigo" mt="sm">
                          ₹{prop.rent.toLocaleString()} / month
                        </Text>

                        <Divider my="sm" />

                        <Group justify="space-between">
                          <Button
                            variant="subtle"
                            size="xs"
                            color="indigo"
                            leftSection={<IconEdit size={14} />}
                            onClick={() => handleOpenEdit(prop)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="subtle"
                            size="xs"
                            color="red"
                            leftSection={<IconTrash size={14} />}
                            onClick={() => handleDeleteProperty(prop.id)}
                          >
                            Delete
                          </Button>
                        </Group>
                      </Card>
                    ))}
                  </SimpleGrid>
                )}
              </Stack>
            </Tabs.Panel>

            {/* TAB 3: RENTAL REQUESTS */}
            <Tabs.Panel value="requests">
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={600} size="lg">
                    Tenant Applications ({rentalRequests.length})
                  </Text>
                  <Select
                    size="xs"
                    value={requestFilter}
                    onChange={(val) => setRequestFilter(val || "all")}
                    data={[
                      { value: "all", label: `All Requests (${rentalRequests.length})` },
                      { value: "pending", label: `Pending (${pendingRequests.length})` },
                      { value: "approved", label: `Approved (${approvedRequests.length})` },
                      { value: "rejected", label: `Rejected (${rejectedRequests.length})` },
                    ]}
                  />
                </Group>

                {filteredRequests.length === 0 ? (
                  <Card padding="xl" radius="md" withBorder ta="center" py={60} bg="white">
                    <Stack align="center" gap="sm">
                      <ThemeIcon size={56} radius="xl" color="gray" variant="light">
                        <IconUser size={30} />
                      </ThemeIcon>
                      <Title order={3}>No applications in this category</Title>
                      <Text c="dimmed" size="sm">
                        Applications from interested tenants will appear here.
                      </Text>
                    </Stack>
                  </Card>
                ) : (
                  <Stack gap="md">
                    {filteredRequests.map((req) => (
                      <Card key={req.id} shadow="xs" padding="lg" radius="md" withBorder bg="white">
                        <Group justify="space-between" align="flex-start">
                          <div>
                            <Group gap="xs">
                              <Text fw={700} size="md">
                                {req.property_title}
                              </Text>
                              <Badge
                                color={
                                  req.status === "approved"
                                    ? "green"
                                    : req.status === "rejected"
                                    ? "red"
                                    : "yellow"
                                }
                                variant="light"
                                size="md"
                              >
                                {req.status.toUpperCase()}
                              </Badge>
                            </Group>
                            <Text size="xs" c="dimmed" mt={2}>
                              📍 {req.property_location} • ₹{req.property_rent.toLocaleString()} / month
                            </Text>
                          </div>

                          <Text size="xs" c="dimmed">
                            Applied: {new Date(req.created_at).toLocaleDateString()}
                          </Text>
                        </Group>

                        <Divider my="sm" />

                        {/* Applicant details */}
                        <Group justify="space-between" align="center">
                          <Group gap="md">
                            <Group gap="xs">
                              <ThemeIcon size="sm" variant="light" color="indigo">
                                <IconUser size={14} />
                              </ThemeIcon>
                              <Text size="sm" fw={600}>
                                {req.tenant_name}
                              </Text>
                            </Group>

                            <Group gap="xs">
                              <ThemeIcon size="sm" variant="light" color="gray">
                                <IconMail size={14} />
                              </ThemeIcon>
                              <Text size="xs" c="dimmed">
                                {req.tenant_email}
                              </Text>
                            </Group>
                          </Group>

                          {/* Action Buttons for Pending */}
                          {req.status === "pending" && (
                            <Group gap="xs">
                              <Button
                                color="green"
                                size="xs"
                                leftSection={<IconCheck size={14} />}
                                onClick={() => handleOpenApprove(req)}
                              >
                                Accept & Rent
                              </Button>
                              <Button
                                color="red"
                                variant="light"
                                size="xs"
                                leftSection={<IconX size={14} />}
                                onClick={() => handleOpenReject(req)}
                              >
                                Reject
                              </Button>
                            </Group>
                          )}
                        </Group>

                        {/* If Rejected, display reason */}
                        {req.status === "rejected" && req.rejection_reason && (
                          <Alert color="red" title="Rejection Reason" mt="sm" icon={<IconAlertCircle size={14} />}>
                            <Text size="xs">{req.rejection_reason}</Text>
                          </Alert>
                        )}

                        {/* If Approved, show badge */}
                        {req.status === "approved" && (
                          <Alert color="green" mt="sm">
                            <Text size="xs">
                              Active lease created with {req.tenant_name}. Digital move-in inspection is unlocked for the tenant.
                            </Text>
                          </Alert>
                        )}
                      </Card>
                    ))}
                  </Stack>
                )}
              </Stack>
            </Tabs.Panel>

            {/* TAB 4: MAINTENANCE */}
            <Tabs.Panel value="maintenance">
              <Stack gap="md">
                <Text fw={600} size="lg">
                  Maintenance Tickets on Your Properties ({maintenanceItems.length})
                </Text>

                {maintenanceItems.length === 0 ? (
                  <Card padding="xl" radius="md" withBorder ta="center" py={60} bg="white">
                    <Stack align="center" gap="sm">
                      <ThemeIcon size={56} radius="xl" color="blue" variant="light">
                        <IconTools size={30} />
                      </ThemeIcon>
                      <Title order={3}>No maintenance tickets</Title>
                      <Text c="dimmed" size="sm">
                        All your rented properties are currently operating in optimal condition.
                      </Text>
                    </Stack>
                  </Card>
                ) : (
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                    {maintenanceItems.map((item) => (
                      <Card key={item.id} shadow="xs" padding="md" radius="md" withBorder bg="white">
                        <Group justify="space-between">
                          <Text fw={700}>{item.property_title}</Text>
                          <Badge
                            color={
                              item.status === "completed"
                                ? "green"
                                : item.status === "in_progress"
                                ? "blue"
                                : "yellow"
                            }
                            variant="light"
                          >
                            {item.status.toUpperCase()}
                          </Badge>
                        </Group>

                        <Text size="xs" c="dimmed" mt={2}>
                          Category: {item.category} • Tenant: {item.tenant_name}
                        </Text>

                        <Text size="sm" mt="xs">
                          {item.description}
                        </Text>

                        {item.repair_image_url && (
                          <Card padding="xs" radius="sm" mt="sm" bg="#f8f9fa" withBorder>
                            <Text size="xs" fw={600} c="green" mb={4}>
                              Repair Photo Evidence Uploaded:
                            </Text>
                            <Image src={item.repair_image_url} height={120} radius="sm" />
                          </Card>
                        )}
                      </Card>
                    ))}
                  </SimpleGrid>
                )}
              </Stack>
            </Tabs.Panel>
          </Tabs>
        )}
      </Container>

      {/* MODAL: ADD PROPERTY */}
      <Modal opened={addOpened} onClose={closeAdd} title="Add New Property Listing" size="lg" radius="md">
        <form onSubmit={handleCreateProperty}>
          <Stack gap="md">
            <TextInput
              label="Property Title"
              placeholder="e.g. Spacious 2 BHK Luxury Flat"
              value={newTitle}
              onChange={(e) => setNewTitle(e.currentTarget.value)}
              required
            />

            <TextInput
              label="Location"
              placeholder="e.g. Madhapur, Hyderabad"
              value={newLocation}
              onChange={(e) => setNewLocation(e.currentTarget.value)}
              required
            />

            <Group grow>
              <Select
                label="Property Type"
                data={["Apartment", "Gated Villa", "Independent House", "Studio Flat"]}
                value={newType}
                onChange={(v) => setNewType(v || "Apartment")}
                required
              />
              <Select
                label="Furnishing Status"
                data={["Fully Furnished", "Semi-Furnished", "Unfurnished"]}
                value={newFurnishing}
                onChange={(v) => setNewFurnishing(v || "Semi-Furnished")}
                required
              />
            </Group>

            <Group grow>
              <NumberInput
                label="Monthly Rent (₹)"
                value={newRent}
                onChange={(val) => setNewRent(Number(val) || 0)}
                min={1000}
                required
              />
              <NumberInput
                label="Bedrooms (BHK)"
                value={newBedrooms}
                onChange={(val) => setNewBedrooms(Number(val) || 1)}
                min={1}
                required
              />
              <NumberInput
                label="Bathrooms"
                value={newBathrooms}
                onChange={(val) => setNewBathrooms(Number(val) || 1)}
                min={1}
                required
              />
            </Group>

            <TextInput
              label="Available From"
              type="date"
              value={newAvailableDate}
              onChange={(e) => setNewAvailableDate(e.currentTarget.value)}
              required
            />

            <TextInput
              label="Image URL (Optional)"
              placeholder="https://images.unsplash.com/..."
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.currentTarget.value)}
            />

            <Textarea
              label="Description"
              placeholder="Describe amenities, connectivity, parking, and rules..."
              minRows={3}
              value={newDescription}
              onChange={(e) => setNewDescription(e.currentTarget.value)}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeAdd}>
                Cancel
              </Button>
              <Button type="submit" color="indigo" loading={savingProperty}>
                Publish Property
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* MODAL: EDIT PROPERTY */}
      <Modal opened={editOpened} onClose={closeEdit} title="Edit Property Details" radius="md">
        <form onSubmit={handleUpdateProperty}>
          <Stack gap="md">
            <NumberInput
              label="Monthly Rent (₹)"
              value={editRent}
              onChange={(val) => setEditRent(Number(val) || 0)}
              required
            />

            <Select
              label="Marketplace Status"
              data={[
                { value: "available", label: "Available (Accepting Applications)" },
                { value: "rented", label: "Rented (Occupied)" },
                { value: "maintenance", label: "Under Maintenance" },
              ]}
              value={editStatus}
              onChange={(val) => setEditStatus(val || "available")}
              required
            />

            <Textarea
              label="Description"
              value={editDescription}
              onChange={(e) => setEditDescription(e.currentTarget.value)}
              minRows={3}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeEdit}>
                Cancel
              </Button>
              <Button type="submit" color="indigo" loading={updatingProperty}>
                Save Changes
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* MODAL: ACCEPT CONFIRMATION */}
      <Modal opened={acceptOpened} onClose={closeAccept} title="Accept Rental Application" radius="md">
        <Stack gap="md">
          {selectedRequest && (
            <>
              <Text size="sm">
                You are about to accept <b>{selectedRequest.tenant_name}</b> ({selectedRequest.tenant_email}) as the tenant for <b>{selectedRequest.property_title}</b>.
              </Text>

              <Alert color="teal" title="System Actions upon Approval:">
                <Text size="xs">
                  • Property status will automatically switch to <b>Rented</b>.<br />
                  • An active lease record will be generated in the database.<br />
                  • The tenant will be notified immediately and granted move-in inspection access.<br />
                  • Any other competing applications for this home will be safely closed.
                </Text>
              </Alert>

              <Group justify="flex-end" mt="md">
                <Button variant="subtle" onClick={closeAccept}>
                  Cancel
                </Button>
                <Button color="green" onClick={handleConfirmApprove} loading={submittingAccept}>
                  Confirm & Approve
                </Button>
              </Group>
            </>
          )}
        </Stack>
      </Modal>

      {/* MODAL: MANDATORY REJECTION REASON */}
      <Modal opened={rejectOpened} onClose={closeReject} title="Reject Rental Application" radius="md">
        <form onSubmit={handleConfirmReject}>
          <Stack gap="md">
            {selectedRequest && (
              <>
                <Text size="sm">
                  Specify the reason for declining <b>{selectedRequest.tenant_name}</b>'s application for <b>{selectedRequest.property_title}</b>:
                </Text>

                <Radio.Group
                  value={rejectionReasonChoice}
                  onChange={setRejectionReasonChoice}
                  label="Select Reason"
                  description="A mandatory reason is required and will be displayed directly to the applicant"
                >
                  <Stack gap="xs" mt="xs">
                    <Radio value="Property is no longer available" label="Property is no longer available" />
                    <Radio value="Property has already been rented" label="Property has already been rented" />
                    <Radio value="Application does not meet rental requirements" label="Application does not meet rental requirements" />
                    <Radio value="Other" label="Other reason (specify below)" />
                  </Stack>
                </Radio.Group>

                {rejectionReasonChoice === "Other" && (
                  <Textarea
                    label="Custom Reason"
                    placeholder="Enter reason for rejection..."
                    value={customRejectionReason}
                    onChange={(e) => setCustomRejectionReason(e.currentTarget.value)}
                    required
                    minRows={2}
                  />
                )}

                <Group justify="flex-end" mt="md">
                  <Button variant="subtle" onClick={closeReject}>
                    Cancel
                  </Button>
                  <Button type="submit" color="red" loading={submittingReject}>
                    Confirm Rejection
                  </Button>
                </Group>
              </>
            )}
          </Stack>
        </form>
      </Modal>

      <Footer />
    </div>
  )
}

export default OwnerDashboard
