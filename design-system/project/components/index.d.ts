import * as React from 'react'
type Icon = React.ComponentType<{ className?: string }>
/** ArrowDown, Cpu, ExternalLink, Github, Loader2, Lock, Mail, Menu, Package, Smartphone, X */
export const Icons: Record<string, Icon>
export interface PageLink { label: string; href: string }
export type Status = 'Shipped' | 'Beta' | 'In development'

export interface HeroProps { name: string; tagline: string; lead?: string; /** Shows the scroll arrow. */ more?: PageLink; className?: string; children?: React.ReactNode }
export function Hero(props: HeroProps): JSX.Element
export interface NavBarProps { brand: string; items: PageLink[]; /** The address of the page being shown. */ current?: string; /** Left out, the bar watches the page itself. */ scrolled?: boolean; defaultMenuOpen?: boolean; className?: string }
export function NavBar(props: NavBarProps): JSX.Element
export interface AppPageHeaderProps { name: string; status: Status; tagline: string; platforms?: string[]; className?: string; /** One gradient BrandButton. */ children?: React.ReactNode }
export function AppPageHeader(props: AppPageHeaderProps): JSX.Element
export interface SectionHeadingProps { title: string; lead?: string; /** emerald on color-gray-900, purple on color-black */ accent?: 'emerald' | 'purple'; as?: 'h1' | 'h2'; id?: string }
export function SectionHeading(props: SectionHeadingProps): JSX.Element
export interface FooterProps { items: PageLink[]; links: PageLink[]; children?: React.ReactNode }
export function Footer(props: FooterProps): JSX.Element
export interface BrandButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'gradient' | 'solid' | 'outline'; loading?: boolean; loadingLabel?: string; /** Renders a link. */ href?: string; target?: string; rel?: string }
export function BrandButton(props: BrandButtonProps): JSX.Element
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'; size?: 'default' | 'sm' | 'lg' | 'icon'; asChild?: boolean }
export function Button(props: ButtonProps): JSX.Element
export interface IconLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> { icon: Icon; label: string }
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
export interface ProjectCardProps { variant?: 'lead' | 'featured' | 'compact'; title: string; href: string; description: string; /** A second sentence, on the lead card only. */ detail?: string; image?: string; imageAlt?: string; /** In a strip under the picture. */ caption?: string; /** The part to keep when the picture is cropped. The middle, if left out. */ keep?: 'top' | 'top-left'; technologies?: string[]; status?: Status }
export function ProjectCard(props: ProjectCardProps): JSX.Element
export interface AppPictureProps { src: string; /** Names the link to the full size. */ name: string; alt: string; width: number; height: number; caption?: string }
export function AppPicture(props: AppPictureProps): JSX.Element
export interface DetailsListProps { /** An item with no value is left out. */ items: { label: string; value?: string; href?: string }[]; className?: string }
export function DetailsList(props: DetailsListProps): JSX.Element
export interface StatusBadgeProps { status: Status }
export function StatusBadge(props: StatusBadgeProps): JSX.Element
export interface TechChipProps { variant?: 'pill' | 'skill' | 'tag'; as?: 'span' | 'li'; className?: string; children: React.ReactNode }
export function TechChip(props: TechChipProps): JSX.Element
export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: string; error?: string; multiline?: boolean }
export const FormField: React.ForwardRefExoticComponent<FormFieldProps & React.RefAttributes<HTMLInputElement | HTMLTextAreaElement>>
export interface FormMessage { title: string; text: string }
export interface FormStatusProps { state?: 'idle' | 'sending' | 'sent' | 'failed'; sent?: FormMessage; failed?: FormMessage; /** Offered after a failure. */ email?: string; className?: string }
export function FormStatus(props: FormStatusProps): JSX.Element
export interface NotifyFormProps { appName: string; /** Sends the address and says whether it went. */ onSend: (email: string) => boolean | Promise<boolean>; className?: string }
export function NotifyForm(props: NotifyFormProps): JSX.Element
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>
export interface RevealProps { from?: 'up' | 'left' | 'right'; delay?: number; duration?: number; className?: string; children: React.ReactNode }
export function Reveal(props: RevealProps): JSX.Element
