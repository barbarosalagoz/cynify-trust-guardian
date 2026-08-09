import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'

interface Props {
  fullName?: string
  workEmail?: string
  phone?: string | null
  company?: string | null
  organizationType?: string | null
  userCount?: string | null
  mainInterest?: string | null
  role?: string | null
  message?: string | null
  sourceLang?: string | null
  sourceUrl?: string | null
  submittedAt?: string
  correlationId?: string
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif', color: '#0f172a' }
const container = { padding: '24px 28px', maxWidth: '640px' }
const label = { fontSize: '12px', color: '#64748b', textTransform: 'uppercase' as const, letterSpacing: '0.08em', margin: '12px 0 2px' }
const value = { fontSize: '14px', margin: '0', color: '#0f172a' }
const hr = { borderColor: '#e2e8f0', margin: '20px 0' }

const Row = ({ k, v }: { k: string; v?: string | null }) =>
  v ? (
    <>
      <Text style={label}>{k}</Text>
      <Text style={value}>{v}</Text>
    </>
  ) : null

const Email = (p: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New demo request — {p.fullName ?? 'Cynify lead'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src="https://cynify.io/brand/cynify-lockup-navy.png"
          alt="Cynify"
          width="132"
          height="45"
          style={{ display: 'block', margin: '0 0 24px' }}
        />
        <Heading style={{ fontSize: '20px', margin: '0 0 4px' }}>New demo request</Heading>
        <Text style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px' }}>
          A new lead submitted the Cynify demo form.
        </Text>
        <Section>
          <Row k="Full name" v={p.fullName} />
          <Row k="Work email" v={p.workEmail} />
          <Row k="Phone" v={p.phone ?? undefined} />
          <Row k="Company" v={p.company ?? undefined} />
          <Row k="Institution type" v={p.organizationType ?? undefined} />
          <Row k="Role" v={p.role ?? undefined} />
          <Row k="User count" v={p.userCount ?? undefined} />
          <Row k="Main interest" v={p.mainInterest ?? undefined} />
          <Row k="Message" v={p.message ?? undefined} />
        </Section>
        <Hr style={hr} />
        <Section>
          <Row k="Source language" v={p.sourceLang ?? undefined} />
          <Row k="Source URL" v={p.sourceUrl ?? undefined} />
          <Row k="Submitted at" v={p.submittedAt} />
          <Row k="Correlation ID" v={p.correlationId} />
        </Section>
        <Hr style={hr} />
        <Text style={{ fontSize: '11px', color: '#94a3b8' }}>
          Do not share confidential or personal data over email. Use the secure Cynify workspace.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'New Cynify demo request',
  displayName: 'Lead — Demo notification',
  previewData: {
    fullName: 'Jane Doe',
    workEmail: 'jane@example.com',
    company: 'Example Corp',
    submittedAt: new Date().toISOString(),
    correlationId: '00000000-0000-0000-0000-000000000000',
  },
}