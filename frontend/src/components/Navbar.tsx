import { useEffect, useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import axios from "axios"
import {
  Group,
  Button,
  Text,
  Badge,
  Menu,
  Avatar,
  UnstyledButton,
  Container,
  Burger,
  Drawer,
  Stack,
  Divider,
  ActionIcon,
  Indicator,
  ScrollArea,
  Card,
} from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import {
  IconHome,
  IconBuilding,
  IconTools,
  IconKey,
  IconUser,
  IconLogout,
  IconChevronDown,
  IconClipboardCheck,
  IconHistory,
  IconBell,
  IconCheck,
  IconBuildingSkyscraper,
} from "@tabler/icons-react"

type UserInfo = {
  id?: number
  sub: string
  name: string
  email: string
  role: string
}

type NotificationItem = {
  id: number
  title: string
  message: string
  type: string
  link: string | null
  is_read: boolean
  created_at: string
}

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [opened, { toggle, close }] = useDisclosure(false)
  const [user, setUser] = useState<UserInfo | null>(null)
  const [hasActiveRental, setHasActiveRental] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const token = localStorage.getItem("access_token")

  const fetchNotifications = async () => {
    if (!token) return
    try {
      const [countRes, listRes] = await Promise.all([
        axios.get("https://rentproof-backend.onrender.com/notifications/unread-count", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("https://rentproof-backend.onrender.com/notifications/", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])
      setUnreadCount(countRes.data.unread_count || 0)
      setNotifications(listRes.data || [])
    } catch (e) {
      // Quiet fail if auth error
    }
  }

  const markNotificationRead = async (id: number, link: string | null) => {
    try {
      await axios.put(`https://rentproof-backend.onrender.com/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchNotifications()
      if (link) {
        navigate(link)
      }
    } catch (e) {
      console.error("Failed to mark notification read:", e)
    }
  }

  const markAllRead = async () => {
    try {
      await axios.put("https://rentproof-backend.onrender.com/notifications/read-all", {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchNotifications()
    } catch (e) {
      console.error("Failed to mark all notifications read:", e)
    }
  }

  useEffect(() => {
    if (token) {
      try {
        const parts = token.split(".")
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]))
          setUser({
            sub: payload.sub,
            name: payload.name || `User #${payload.sub}`,
            email: payload.email || "",
            role: (payload.role || "customer").toLowerCase(),
          })
        }
      } catch (e) {
        console.log("Token decode error:", e)
      }

      // Fetch user profile from database to ensure fresh name/email
      axios
        .get("https://rentproof-backend.onrender.com/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data) {
            setUser((prev) => ({
              ...prev,
              sub: String(res.data.id),
              name: res.data.name,
              email: res.data.email,
              role: res.data.role.toLowerCase(),
            }))
          }
        })
        .catch(() => {})

      // Check if tenant has active rental
      axios
        .get("https://rentproof-backend.onrender.com/rental-requests/my-rental", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data.has_rental) {
            setHasActiveRental(true)
          } else {
            setHasActiveRental(false)
          }
        })
        .catch(() => {})

      fetchNotifications()
    } else {
      setUser(null)
      setHasActiveRental(false)
      setNotifications([])
      setUnreadCount(0)
    }
  }, [token, location.pathname])

  const handleLogout = () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("user_info")
    setUser(null)
    setHasActiveRental(false)
    setNotifications([])
    setUnreadCount(0)
    navigate("/")
  }

  const isActive = (path: string) => location.pathname === path

  const isTenant = user?.role === "customer" || user?.role === "tenant"
  const isOwner = user?.role === "owner"
  const isProvider = user?.role === "provider"

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid #e9ecef",
      }}
    >
      <Container size="xl" h={70}>
        <Group justify="space-between" h="100%">
          {/* Logo & Brand */}
          <UnstyledButton onClick={() => navigate("/")}>
            <Group gap="xs">
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #1c7ed6 0%, #1971c2 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  boxShadow: "0 2px 8px rgba(28, 126, 214, 0.3)",
                }}
              >
                <IconHome size={22} stroke={2.2} />
              </div>
              <div>
                <Text fw={800} size="xl" lh={1.1} c="blue.9">
                  RentProof
                </Text>
                <Text size="10px" fw={600} c="dimmed" tt="uppercase" lts={1}>
                  Trusted Rentals
                </Text>
              </div>
            </Group>
          </UnstyledButton>

          {/* Center Navigation (Desktop) */}
          <Group gap="md" visibleFrom="md">
            <Button
              variant={isActive("/") ? "light" : "subtle"}
              color="blue"
              onClick={() => navigate("/")}
            >
              Explore Homes
            </Button>

            <Button
              variant={isActive("/properties") ? "light" : "subtle"}
              color="blue"
              onClick={() => navigate("/properties")}
            >
              All Properties
            </Button>

            <Button
              variant={isActive("/services") ? "light" : "subtle"}
              color="blue"
              onClick={() => navigate("/services")}
            >
              Home Services
            </Button>

            {isTenant && (
              <Button
                variant={isActive("/my-rental") ? "light" : "subtle"}
                color={hasActiveRental ? "teal" : "blue"}
                leftSection={hasActiveRental ? <IconKey size={16} /> : undefined}
                onClick={() => navigate("/my-rental")}
              >
                My Rental
              </Button>
            )}

            {isOwner && (
              <Button
                variant={isActive("/owner-dashboard") ? "filled" : "light"}
                color="indigo"
                leftSection={<IconBuildingSkyscraper size={16} />}
                onClick={() => navigate("/owner-dashboard")}
              >
                Owner Portal
              </Button>
            )}

            {isProvider && (
              <Button
                variant={isActive("/provider-dashboard") ? "filled" : "light"}
                color="orange"
                leftSection={<IconTools size={16} />}
                onClick={() => navigate("/provider-dashboard")}
              >
                Provider Portal
              </Button>
            )}
          </Group>

          {/* Right Action (Notifications & User Profile) */}
          <Group gap="sm" visibleFrom="sm">
            {user ? (
              <Group gap="xs">
                {/* Notification Bell */}
                <Menu shadow="lg" width={340} position="bottom-end">
                  <Menu.Target>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="lg"
                      radius="xl"
                      title="Notifications"
                    >
                      <Indicator
                        disabled={unreadCount === 0}
                        color="red"
                        size={9}
                        offset={4}
                      >
                        <IconBell size={20} />
                      </Indicator>
                    </ActionIcon>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Group justify="space-between" px="xs" py={6}>
                      <Text fw={700} size="sm">Notifications</Text>
                      {unreadCount > 0 && (
                        <Button
                          variant="subtle"
                          size="compact-xs"
                          color="blue"
                          leftSection={<IconCheck size={12} />}
                          onClick={markAllRead}
                        >
                          Mark all read
                        </Button>
                      )}
                    </Group>
                    <Divider />

                    <ScrollArea.Autosize mah={300}>
                      {notifications.length === 0 ? (
                        <Text size="xs" c="dimmed" ta="center" py="lg">
                          No notifications yet
                        </Text>
                      ) : (
                        notifications.map((n) => (
                          <Menu.Item
                            key={n.id}
                            onClick={() => markNotificationRead(n.id, n.link)}
                            style={{
                              backgroundColor: n.is_read ? "transparent" : "#f0f7ff",
                              borderLeft: n.is_read ? "none" : "3px solid #1c7ed6",
                              padding: "8px 12px",
                            }}
                          >
                            <Text size="xs" fw={n.is_read ? 500 : 700}>
                              {n.title}
                            </Text>
                            <Text size="11px" c="dimmed" lineClamp={2} mt={2}>
                              {n.message}
                            </Text>
                            <Text size="10px" c="gray.5" mt={4}>
                              {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                          </Menu.Item>
                        ))
                      )}
                    </ScrollArea.Autosize>
                  </Menu.Dropdown>
                </Menu>

                {hasActiveRental && isTenant && (
                  <Badge
                    color="teal"
                    variant="light"
                    size="md"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate("/my-rental")}
                  >
                    Active Tenant 🏠
                  </Badge>
                )}

                {isOwner && (
                  <Badge
                    color="indigo"
                    variant="light"
                    size="md"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate("/owner-dashboard")}
                  >
                    Property Owner 🏢
                  </Badge>
                )}

                <Menu shadow="md" width={240} position="bottom-end">
                  <Menu.Target>
                    <UnstyledButton
                      style={{
                        padding: "6px 12px",
                        borderRadius: 8,
                        backgroundColor: "#f8f9fa",
                        border: "1px solid #dee2e6",
                      }}
                    >
                      <Group gap="xs">
                        <Avatar color="blue" radius="xl" size={28}>
                          {user.name ? user.name.charAt(0).toUpperCase() : user.sub.charAt(0)}
                        </Avatar>
                        <div style={{ maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          <Text size="sm" fw={600} truncate>
                            {user.name || `User #${user.sub}`}
                          </Text>
                        </div>
                        <IconChevronDown size={14} color="gray" />
                      </Group>
                    </UnstyledButton>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <div style={{ padding: "8px 12px" }}>
                      <Text size="sm" fw={700}>
                        {user.name}
                      </Text>
                      <Text size="xs" c="dimmed" truncate>
                        {user.email || user.role}
                      </Text>
                    </div>
                    <Divider />

                    <Menu.Label>Workspaces</Menu.Label>

                    {isOwner && (
                      <Menu.Item
                        leftSection={<IconBuildingSkyscraper size={16} />}
                        onClick={() => navigate("/owner-dashboard")}
                      >
                        Owner Dashboard
                      </Menu.Item>
                    )}

                    {isProvider && (
                      <Menu.Item
                        leftSection={<IconTools size={16} />}
                        onClick={() => navigate("/provider-dashboard")}
                      >
                        Provider Dashboard
                      </Menu.Item>
                    )}

                    {isTenant && (
                      <>
                        <Menu.Item
                          leftSection={<IconKey size={16} />}
                          onClick={() => navigate("/my-rental")}
                        >
                          My Rental Hub
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconClipboardCheck size={16} />}
                          onClick={() => navigate("/inspection")}
                        >
                          Move-in Inspection
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconTools size={16} />}
                          onClick={() => navigate("/maintenance")}
                        >
                          Maintenance Requests
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconHistory size={16} />}
                          onClick={() => navigate("/bookings")}
                        >
                          Service Bookings
                        </Menu.Item>
                      </>
                    )}

                    <Menu.Divider />
                    <Menu.Item
                      leftSection={<IconUser size={16} />}
                      onClick={() => navigate("/profile")}
                    >
                      Profile Settings
                    </Menu.Item>
                    <Menu.Item
                      color="red"
                      leftSection={<IconLogout size={16} />}
                      onClick={handleLogout}
                    >
                      Logout
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            ) : (
              <Group gap="xs">
                <Button variant="subtle" color="blue" onClick={() => navigate("/login")}>
                  Sign In
                </Button>
                <Button color="blue" onClick={() => navigate("/register")}>
                  Register
                </Button>
              </Group>
            )}
          </Group>

          {/* Mobile Burger */}
          <Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" />
        </Group>
      </Container>

      {/* Mobile Drawer */}
      <Drawer opened={opened} onClose={close} title="Menu" padding="md" size="xs">
        <Stack gap="sm">
          {user && (
            <Card padding="xs" radius="md" withBorder bg="#f8f9fa">
              <Group gap="xs">
                <Avatar color="blue" radius="xl">
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
                <div>
                  <Text size="sm" fw={700}>{user.name}</Text>
                  <Text size="xs" c="dimmed">{user.email || user.role}</Text>
                </div>
              </Group>
            </Card>
          )}

          <Button
            variant="subtle"
            leftSection={<IconHome size={18} />}
            onClick={() => {
              navigate("/")
              close()
            }}
            fullWidth
          >
            Explore Homes
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconBuilding size={18} />}
            onClick={() => {
              navigate("/properties")
              close()
            }}
            fullWidth
          >
            All Properties
          </Button>

          <Button
            variant="subtle"
            leftSection={<IconTools size={18} />}
            onClick={() => {
              navigate("/services")
              close()
            }}
            fullWidth
          >
            Home Services
          </Button>

          {isOwner && (
            <Button
              color="indigo"
              leftSection={<IconBuildingSkyscraper size={18} />}
              onClick={() => {
                navigate("/owner-dashboard")
                close()
              }}
              fullWidth
            >
              Owner Dashboard
            </Button>
          )}

          {isProvider && (
            <Button
              color="orange"
              leftSection={<IconTools size={18} />}
              onClick={() => {
                navigate("/provider-dashboard")
                close()
              }}
              fullWidth
            >
              Provider Dashboard
            </Button>
          )}

          {isTenant && (
            <>
              <Divider my="xs" label="Tenant Tools" labelPosition="center" />
              <Button
                variant="subtle"
                leftSection={<IconKey size={18} />}
                onClick={() => {
                  navigate("/my-rental")
                  close()
                }}
                fullWidth
              >
                My Rental Hub
              </Button>
              <Button
                variant="subtle"
                leftSection={<IconClipboardCheck size={18} />}
                onClick={() => {
                  navigate("/inspection")
                  close()
                }}
                fullWidth
              >
                Move-in Inspection
              </Button>
              <Button
                variant="subtle"
                leftSection={<IconTools size={18} />}
                onClick={() => {
                  navigate("/maintenance")
                  close()
                }}
                fullWidth
              >
                Maintenance Requests
              </Button>
            </>
          )}

          {user && (
            <>
              <Divider my="xs" />
              <Button
                variant="subtle"
                leftSection={<IconUser size={18} />}
                onClick={() => {
                  navigate("/profile")
                  close()
                }}
                fullWidth
              >
                Profile Settings
              </Button>
              <Button
                color="red"
                variant="subtle"
                leftSection={<IconLogout size={18} />}
                onClick={() => {
                  handleLogout()
                  close()
                }}
                fullWidth
              >
                Logout
              </Button>
            </>
          )}

          {!user && (
            <>
              <Divider my="xs" />
              <Button
                variant="light"
                onClick={() => {
                  navigate("/login")
                  close()
                }}
                fullWidth
              >
                Sign In
              </Button>
              <Button
                variant="filled"
                onClick={() => {
                  navigate("/register")
                  close()
                }}
                fullWidth
              >
                Create Account
              </Button>
            </>
          )}
        </Stack>
      </Drawer>
    </header>
  )
}
