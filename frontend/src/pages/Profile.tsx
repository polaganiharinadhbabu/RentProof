import { useEffect, useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Avatar,
  Badge,
  Button,
  Card,
  Container,
  Group,
  Stack,
  Text,
  Title,
  Divider,
  ThemeIcon,
  Loader,
  Center,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconUser,
  IconShieldCheck,
  IconMail,
  IconId,
  IconHome,
  IconTools,
} from "@tabler/icons-react"

type UserProfile = {
  id: number
  name: string
  email: string
  role: string
}

function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("access_token")
        if (!token) {
          navigate("/login")
          return
        }

        const response = await axios.get(
          "https://rentproof-backend.onrender.com/users/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        setProfile(response.data)
      } catch (error) {
        console.log("Failed to fetch profile:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case "owner":
        return "indigo"
      case "provider":
        return "orange"
      case "admin":
        return "red"
      default:
        return "teal"
    }
  }

  const formatRoleName = (role: string) => {
    switch (role.toLowerCase()) {
      case "owner":
        return "Property Owner / Landlord"
      case "provider":
        return "Verified Service Provider"
      case "admin":
        return "System Administrator"
      case "customer":
      case "tenant":
        return "Verified Tenant"
      default:
        return role
    }
  }

  return (
    <Container size="sm" py="xl">
      <Group justify="space-between" mb="xl">
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>

        <Text fw={800} size="lg" c="blue.8">
          RentProof
        </Text>
      </Group>

      <Card
        shadow="md"
        padding="xl"
        radius="lg"
        withBorder
        bg="white"
      >
        {loading ? (
          <Center py={60}>
            <Loader size="lg" color="blue" />
          </Center>
        ) : profile ? (
          <Stack align="center" gap="lg">
            <Avatar
              size={90}
              radius={90}
              color={getRoleColor(profile.role)}
              variant="filled"
            >
              {profile.name ? profile.name.charAt(0).toUpperCase() : <IconUser size={45} />}
            </Avatar>

            <div style={{ textAlign: "center" }}>
              <Title order={2}>
                {profile.name}
              </Title>
              <Text c="dimmed" size="sm" mt={4}>
                {profile.email}
              </Text>
            </div>

            <Badge
              size="lg"
              color={getRoleColor(profile.role)}
              variant="light"
              leftSection={<IconShieldCheck size={16} />}
            >
              {formatRoleName(profile.role)}
            </Badge>

            <Card
              w="100%"
              padding="lg"
              radius="md"
              withBorder
              bg="#fcfcfd"
            >
              <Stack gap="md">
                <Group justify="space-between">
                  <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color="blue">
                      <IconUser size={14} />
                    </ThemeIcon>
                    <Text c="dimmed" size="sm">
                      Full Name
                    </Text>
                  </Group>
                  <Text fw={600}>
                    {profile.name}
                  </Text>
                </Group>

                <Divider />

                <Group justify="space-between">
                  <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color="teal">
                      <IconMail size={14} />
                    </ThemeIcon>
                    <Text c="dimmed" size="sm">
                      Email Address
                    </Text>
                  </Group>
                  <Text fw={600}>
                    {profile.email}
                  </Text>
                </Group>

                <Divider />

                <Group justify="space-between">
                  <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color="gray">
                      <IconId size={14} />
                    </ThemeIcon>
                    <Text c="dimmed" size="sm">
                      Account ID
                    </Text>
                  </Group>
                  <Text fw={600}>
                    #{profile.id}
                  </Text>
                </Group>

                <Divider />

                <Group justify="space-between">
                  <Group gap="xs">
                    <ThemeIcon size="sm" variant="light" color={getRoleColor(profile.role)}>
                      <IconShieldCheck size={14} />
                    </ThemeIcon>
                    <Text c="dimmed" size="sm">
                      Account Role
                    </Text>
                  </Group>
                  <Badge color={getRoleColor(profile.role)} variant="filled" size="sm">
                    {profile.role.toUpperCase()}
                  </Badge>
                </Group>
              </Stack>
            </Card>

            {/* Role Shortcuts */}
            <Group grow w="100%" mt="xs">
              {profile.role.toLowerCase() === "owner" && (
                <Button
                  color="indigo"
                  leftSection={<IconHome size={18} />}
                  onClick={() => navigate("/owner-dashboard")}
                >
                  Go to Owner Dashboard
                </Button>
              )}
              {profile.role.toLowerCase() === "provider" && (
                <Button
                  color="orange"
                  leftSection={<IconTools size={18} />}
                  onClick={() => navigate("/provider-dashboard")}
                >
                  Go to Provider Portal
                </Button>
              )}
              {(profile.role.toLowerCase() === "customer" || profile.role.toLowerCase() === "tenant") && (
                <Button
                  color="teal"
                  leftSection={<IconHome size={18} />}
                  onClick={() => navigate("/my-rental")}
                >
                  Go to My Rental Hub
                </Button>
              )}
            </Group>
          </Stack>
        ) : (
          <Text c="red" ta="center">Failed to load profile details.</Text>
        )}
      </Card>
    </Container>
  )
}

export default Profile