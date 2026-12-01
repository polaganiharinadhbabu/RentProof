import { useState } from "react"
import axios from "axios"
import { useNavigate, useParams } from "react-router-dom"
import {
  Alert,
  Button,
  Card,
  Container,
  Group,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core"
import {
  IconArrowLeft,
  IconCheck,
  IconMessage,
  IconStar,
  IconAlertCircle,
} from "@tabler/icons-react"

function Review() {
  const { bookingId } = useParams()
  const navigate = useNavigate()

  const [rating, setRating] = useState("5")
  const [comment, setComment] = useState("")
  const [message, setMessage] = useState("")

  const handleReview = async (event: React.FormEvent) => {
    event.preventDefault()

    try {
      const token = localStorage.getItem("access_token")

      const response = await axios.post(
        "https://rentproof-backend.onrender.com/reviews/",
        {
          booking_id: Number(bookingId),
          rating: Number(rating),
          comment: comment,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      console.log("Review submitted:", response.data)

      setMessage("Review submitted successfully!")
    } catch (error) {
      console.log("Review submission failed:", error)

      setMessage("Failed to submit review.")
    }
  }

  return (
    <Container size="sm" py="xl">

      {/* Header */}
      <Group justify="space-between" mb="xl">
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>

        <Text fw={700} size="lg">
          RentProof
        </Text>
      </Group>

      {/* Review Card */}
      <Card
        shadow="sm"
        padding="xl"
        radius="md"
        withBorder
      >
        <Stack gap="lg">

          <div>
            <Title order={2}>
              Leave a Review
            </Title>

            <Text c="dimmed" mt="xs">
              Share your experience with this service.
            </Text>
          </div>

          {/* Booking */}
          <Card
            padding="md"
            radius="md"
            withBorder
          >
            <Text size="sm" c="dimmed">
              Booking
            </Text>

            <Text fw={600} mt={4}>
              Booking #{bookingId}
            </Text>
          </Card>

          {/* Rating */}
          <Select
            label="Rating"
            placeholder="Select rating"
            leftSection={<IconStar size={18} />}
            value={rating}
            onChange={(value) => setRating(value || "5")}
            data={[
              { value: "5", label: "5 - Excellent" },
              { value: "4", label: "4 - Good" },
              { value: "3", label: "3 - Average" },
              { value: "2", label: "2 - Poor" },
              { value: "1", label: "1 - Very Poor" },
            ]}
            required
          />

          {/* Comment */}
          <Textarea
            label="Comment"
            placeholder="Write your feedback"
            leftSection={<IconMessage size={18} />}
            minRows={5}
            value={comment}
            onChange={(event) =>
              setComment(event.currentTarget.value)
            }
          />

          {/* Submit */}
          <Button
            type="submit"
            size="md"
            leftSection={<IconCheck size={18} />}
            onClick={handleReview}
            fullWidth
          >
            Submit Review
          </Button>

          {/* Message */}
          {message && (
            <Alert
              color={
                message.includes("successfully")
                  ? "green"
                  : "red"
              }
              icon={
                message.includes("successfully")
                  ? <IconCheck size={18} />
                  : <IconAlertCircle size={18} />
              }
            >
              {message}
            </Alert>
          )}

        </Stack>
      </Card>
    </Container>
  )
}

export default Review