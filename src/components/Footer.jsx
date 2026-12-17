import styled from 'styled-components';

const FooterWrap = styled.footer`
  width: 100%;
  text-align: center;
  padding: 1.25rem 1rem 1.75rem;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted};
`;

const FooterLine = styled.p`
  line-height: 1.6;

  strong {
    color: ${({ theme }) => theme.textSecondary};
    font-weight: 700;
  }
`;

export function Footer() {
  return (
    <FooterWrap>
      <FooterLine>
        <strong>CrownGrid &amp; PathLink</strong> · 220 Unique Daily Logic Configurations · Built
        with React.js &amp; Styled Components
      </FooterLine>
      <FooterLine>Bluestock Fintech SDE Internship Capstone Project</FooterLine>
    </FooterWrap>
  );
}
