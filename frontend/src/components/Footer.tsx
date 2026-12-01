import { Container, Group, Stack, Text, Title, SimpleGrid, UnstyledButton } from "@mantine/core"
import { useNavigate } from "react-router-dom"
import { IconHome, IconShieldCheck, IconTools, IconClipboardCheck } from "@tabler/icons-react"

export function Footer() {
  const navigate = useNavigate()

  return (
    <footer
      style={{
        backgroundColor: "#101113",
        color: "#c1c2c5",
        marginTop: "auto",
        borderTop: "1px solid #2c2e33",
        padding: "50px 0 30px",
      }}
    >
      <Container size="xl">
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="xl" mb="xl">
          {/* Brand */}
          <Stack gap="sm">
            <Group gap="xs">
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "#1c7ed6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
              >
                <IconHome size={18} />
              </div>
              <Title order={3} c="white">
                RentProof
              </Title>
            </Group>
            <Text size="sm" c="dimmed">
              Find a home you can trust. Complete rental marketplace with move-in condition audits and on-demand maintenance.
            </Text>
          </Stack>

          {/* Marketplace Links */}
          <Stack gap="xs">
            <Text fw={700} c="white" size="sm" tt="uppercase" lts={1}>
              Rental Marketplace
            </Text>
            <UnstyledButton onClick={() => navigate("/")}>
              <Text size="sm" c="dimmed">Explore Homes</Text>
            </UnstyledButton>
            <UnstyledButton onClick={() => navigate("/properties")}>
              <Text size="sm" c="dimmed">Available Properties</Text>
            </UnstyledButton>
            <UnstyledButton onClick={() => navigate("/services")}>
              <Text size="sm" c="dimmed">On-Demand Home Services</Text>
            </UnstyledButton>
          </Stack>

          {/* Tenant Safeguards */}
          <Stack gap="xs">
            <Text fw={700} c="white" size="sm" tt="uppercase" lts={1}>
              Tenant Protection
            </Text>
            <Group gap="xs">
              <IconShieldCheck size={16} color="#40c057" />
              <Text size="sm" c="dimmed">Verified Properties</Text>
            </Group>
            <Group gap="xs">
              <IconClipboardCheck size={16} color="#228be6" />
              <Text size="sm" c="dimmed">Digital Move-in Proof</Text>
            </Group>
            <Group gap="xs">
              <IconTools size={16} color="#fd7e14" />
              <Text size="sm" c="dimmed">Certified Maintenance</Text>
            </Group>
          </Stack>

          {/* Quick Account Links */}
          <Stack gap="xs">
            <Text fw={700} c="white" size="sm" tt="uppercase" lts={1}>
              Account & Portal
            </Text>
            <UnstyledButton onClick={() => navigate("/my-rental")}>
              <Text size="sm" c="dimmed">My Rental Property</Text>
            </UnstyledButton>
            <UnstyledButton onClick={() => navigate("/maintenance")}>
              <Text size="sm" c="dimmed">Report Maintenance</Text>
            </UnstyledButton>
            <UnstyledButton onClick={() => navigate("/login")}>
              <Text size="sm" c="dimmed">Sign In</Text>
            </UnstyledButton>
          </Stack>
        </SimpleGrid>

        <Group justify="space-between" pt="xl" style={{ borderTop: "1px solid #25262b" }}>
          <Text size="xs" c="dimmed">
            © {new Date().getFullYear()} RentProof Technologies. All rights reserved.
          </Text>
          <Text size="xs" c="dimmed">
            Find a home you can trust.
          </Text>
        </Group>
      </Container>
    </footer>
  )
}
