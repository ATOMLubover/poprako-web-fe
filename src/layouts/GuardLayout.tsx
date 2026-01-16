type Props = {
  children: React.ReactNode;
};

export default function GuardLayout({ children }: Props) {
  return <main>{children}</main>;
}
