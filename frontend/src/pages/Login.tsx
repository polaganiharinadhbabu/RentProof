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
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core"
import {
  IconAlertCircle,
  IconLock,
  IconMail,
  IconLogin,
} from "@tabler/icons-react"

type LoginProps = {
  onLogin: () => void
}

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")

  const navigate = useNavigate()

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()

    try {
      const response = await axios.post(
        "https://rentproof-backend.onrender.com/auth/login",
        {
          email: email,
          password: password,
        }
      )

      const token = response.data.access_token

      localStorage.setItem("access_token", token)
      if (response.data.user) {
        localStorage.setItem("user_info", JSON.stringify(response.data.user))
      }

      console.log("Login successful")

      onLogin()

      const tokenParts = token.split(".")
      const payload = JSON.parse(atob(tokenParts[1]))
      const role = (payload.role || "").toLowerCase()

      if (role === "provider") {
        navigate("/provider-dashboard")
      } else if (role === "owner") {
        navigate("/owner-dashboard")
      } else {
        navigate("/")
      }


    } catch (error) {
      console.log("Login failed:", error)

      setMessage("Invalid email or password.")
    }
  }

  return (
    <Center
      mih="100vh"
      px="md"
    >
      <Container size={420} w="100%">

        <Card
          shadow="md"
          padding="xl"
          radius="md"
          withBorder
        >
          <Button
            variant="subtle"
            size="xs"
            onClick={() => navigate("/")}
            mb="sm"
          >
            ← Back to Marketplace
          </Button>
          <Stack gap="lg">

            {/* Logo / Title */}
            <div style={{ textAlign: "center" }}>
              <Title order={1}>
                RentProof
              </Title>

              <Text c="dimmed" mt="xs">
                Rental Management & Property Services Platform
              </Text>
            </div>

            {/* Error Message */}
            {message && (
              <Alert
                color="red"
                icon={<IconAlertCircle size={18} />}
              >
                {message}
              </Alert>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin}>
              <Stack gap="md">

                <TextInput
                  label="Email"
                  placeholder="Enter your email"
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
                  placeholder="Enter your password"
                  leftSection={<IconLock size={18} />}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.currentTarget.value)
                  }
                  required
                />

                <Button
                  type="submit"
                  size="md"
                  leftSection={<IconLogin size={18} />}
                  fullWidth
                >
                  Login
                </Button>

              </Stack>
            </form>

            <Text
  size="sm"
  ta="center"
  c="blue"
  style={{ cursor: "pointer" }}
  onClick={() => navigate("/register")}
>
  Don't have an account? Create Account
</Text>

          </Stack>
        </Card>

      </Container>
    </Center>
  )
}

export default Login