import * as React from 'react'
type Icon = React.ComponentType<{ className?: string }>
/** ArrowDown, Cpu, ExternalLink, Github, Loader2, Lock, Mail, MapPin, Menu, Package, Phone, Smartphone, X */
export const Icons: Record<string, Icon>

export interface HeroProps { greeting: string; name: string; titles: string[]; lead: string; onMore?: () => void; className?: string; children?: React.ReactNode }
export function Hero(props: HeroProps): JSX.Element
export interface NavBarProps { brand: string; items: string[]; scrolled?: boolean; defaultMenuOpen?: boolean; onSelect?: (item: string) => void; className?: string }
export function NavBar(props: NavBarProps): JSX.Element
export interface SectionHeadingProps { title: string; lead?: string; accent?: 'emerald' | 'purple'; id?: string }
export function SectionHeading(props: SectionHeadingProps): JSX.Element
export interface FooterProps { children: React.ReactNode }
export function Footer(props: FooterProps): JSX.Element
export interface BrandButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'gradient' | 'solid' | 'outline'; loading?: boolean; loadingLabel?: string; /** With variant 'outline', renders a link. */ href?: string; target?: string; rel?: string }
export function BrandButton(props: BrandButtonProps): JSX.Element
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'; size?: 'default' | 'sm' | 'lg' | 'icon'; asChild?: boolean }
export function Button(props: ButtonProps): JSX.Element
export interface IconLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> { icon: Icon; label: string; variant?: 'glass' | 'square' | 'overlay' | 'overlay-sm' }
export function IconLink(props: IconLinkProps): JSX.Element
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}
export function Card(props: CardProps): JSX.Element
export function CardHeader(props: CardProps): JSX.Element
export function CardTitle(props: CardProps): JSX.Element
export function CardDescription(props: CardProps): JSX.Element
export function CardAction(props: CardProps): JSX.Element
export function CardContent(props: CardProps): JSX.Element
export function CardFooter(props: CardProps): JSX.Element
export interface FeatureCardProps { icon: Icon; title: string; children: React.ReactNode }
export function FeatureCard(props: FeatureCardProps): JSX.Element
export interface SkillCardProps { title: string; note: string; skills: string[]; accent?: 'emerald' | 'blue' | 'purple' }
export function SkillCard(props: SkillCardProps): JSX.Element
export interface ProjectCardProps { variant?: 'featured' | 'compact'; title: string; description: string; image: string; imageAlt?: string; technologies: string[]; status?: 'Shipped' | 'In development' | 'Personal tool'; github?: string; live?: string }
export function ProjectCard(props: ProjectCardProps): JSX.Element
export interface ContactRowProps { icon: Icon; label: string; value: string; href?: string }
export function ContactRow(props: ContactRowProps): JSX.Element
export interface StatusBadgeProps { status: 'Shipped' | 'In development' | 'Personal tool' }
export function StatusBadge(props: StatusBadgeProps): JSX.Element
export interface TechChipProps { variant?: 'pill' | 'skill' | 'tag'; className?: string; children: React.ReactNode }
export function TechChip(props: TechChipProps): JSX.Element
export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; error?: string; multiline?: boolean }
export const FormField: React.ForwardRefExoticComponent<FormFieldProps & React.RefAttributes<HTMLInputElement | HTMLTextAreaElement>>
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>
export interface RevealProps { from?: 'up' | 'left' | 'right'; delay?: number; duration?: number; className?: string; children: React.ReactNode }
export function Reveal(props: RevealProps): JSX.Element
