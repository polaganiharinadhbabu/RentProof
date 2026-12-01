import { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Alert,
  Button,
  Card,
  Center,
  Container,
  PasswordInput,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core"
import {
  IconAlertCircle,
  IconCheck,
  IconLock,
  IconMail,
  IconUser,
  IconUserPlus,
  IconShieldCheck,
} from "@tabler/icons-react"

function Register() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<string>("tenant")
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage("")

    try {
      await axios.post(
        "https://rentproof-backend.onrender.com/auth/register",
        {
          name,
          email,
          password,
          role,
        }
      )

      setSuccess(true)
      setMessage("Registration successful! Redirecting to login...")

      setTimeout(() => {
        navigate("/login")
      }, 1500)
    } catch (error: any) {
      console.log("Registration failed:", error)
      setSuccess(false)
      const detail = error.response?.data?.detail || "Registration failed. Email may already exist."
      setMessage(detail)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Center mih="100vh" px="md" py="xl" bg="#f8f9fa">
      <Container size={440} w="100%">
        <Card shadow="md" padding="xl" radius="lg" withBorder bg="white">
          <Button
            variant="subtle"
            size="xs"
            onClick={() => navigate("/")}
            mb="sm"
          >
            ← Back to Marketplace
          </Button>
          <Stack gap="lg">

            <div style={{ textAlign: "center" }}>
              <Title order={1} size="h2" c="blue.9">
                RentProof
              </Title>
              <Text c="dimmed" size="sm" mt="xs">
                Create an account to join RentProof
              </Text>
            </div>

            {message && (
              <Alert
                color={success ? "green" : "red"}
                icon={
                  success
                    ? <IconCheck size={18} />
                    : <IconAlertCircle size={18} />
                }
              >
                {message}
              </Alert>
            )}

            <form onSubmit={handleRegister}>
              <Stack gap="md">

                <TextInput
                  label="Full Name"
                  placeholder="e.g. John Doe"
                  leftSection={<IconUser size={18} />}
                  value={name}
                  onChange={(event) =>
                    setName(event.currentTarget.value)
                  }
                  required
                />

                <TextInput
                  label="Email Address"
                  placeholder="e.g. user@example.com"
                  type="email"
                  leftSection={<IconMail size={18} />}
                  value={email}
                  onChange={(event) =>
                    setEmail(event.currentTarget.value)
                  }
                  required
                />

                <PasswordInput
                  label="Password"
                  placeholder="Create a secure password"
                  leftSection={<IconLock size={18} />}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.currentTarget.value)
                  }
                  required
                />

                <Select
                  label="Account Type / Role"
                  description="Choose how you will be using RentProof"
                  leftSection={<IconShieldCheck size={18} />}
                  data={[
                    { value: "tenant", label: "🏠 Tenant (Browse & Rent Properties)" },
                    { value: "owner", label: "🏢 Property Owner / Landlord (List & Manage Properties)" },
                    { value: "provider", label: "🔧 Service Provider (Perform Repairs & Maintenance)" },
                  ]}
                  value={role}
                  onChange={(val) => setRole(val || "tenant")}
                  required
                />

                <Button
                  type="submit"
                  size="md"
                  loading={submitting}
                  leftSection={<IconUserPlus size={18} />}
                  fullWidth
                  mt="xs"
                >
                  Register
                </Button>

              </Stack>
            </form>

            <Text
              size="sm"
              ta="center"
              c="blue"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/login")}
            >
              Already have an account? Sign in
            </Text>

          </Stack>
        </Card>
      </Container>
    </Center>
  )
}

export default Register