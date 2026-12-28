'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { toast } from 'sonner'
import { Card } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Github, Mail, MapPin, Phone, Loader2 } from 'lucide-react'

const contactFormSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormData = z.infer<typeof contactFormSchema>

export function ContactSection() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
  })

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY || 'YOUR_WEB3FORMS_ACCESS_KEY',
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          subject: data.subject,
          message: data.message,
          from_name: 'Crivac.com Contact Form',
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success('Message sent successfully!', {
          description: "Thank you for reaching out. I'll get back to you soon.",
        })
        reset()
      } else {
        throw new Error(result.message || 'Failed to send message')
      }
    } catch (error) {
      toast.error('Failed to send message', {
        description: 'Please try again or contact me directly via email.',
      })
      console.error('Form submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: Mail,
      label: 'Email',
      value: 'admin@crivac.com',
      href: 'mailto:admin@crivac.com',
    },
    {
      icon: Phone,
      label: 'Phone',
      value: '+1 (619)800-4881',
      href: 'tel:+16198004881',
    },
    {
      icon: MapPin,
      label: 'Location',
      value: 'Chula Vista, CA',
      href: '#',
    },
  ]

  const socialLinks = [
    { icon: Github, href: 'https://github.com/dcrivac', label: 'GitHub' },
    { icon: Mail, href: 'mailto:admin@crivac.com', label: 'Email' },
  ]

  return (
    <section id="contact" className="bg-black py-20">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="mb-6 text-4xl text-white md:text-5xl">Get In Touch</h2>
          <div className="mx-auto h-1 w-24 bg-gradient-to-r from-purple-400 to-pink-400"></div>
          <p className="mx-auto mt-6 max-w-2xl text-gray-400">
            I'm always interested in new opportunities and interesting projects. Let's discuss how
            we can work together!
          </p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Card className="border-white/10 bg-gray-900/50 p-8">
              <h3 className="mb-6 text-2xl text-white">Send me a message</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="firstName" className="mb-2 block text-sm text-gray-300">
                      First Name
                    </label>
                    <Input
                      id="firstName"
                      {...register('firstName')}
                      placeholder="Your first name"
                      className="bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500"
                      disabled={isSubmitting}
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-400">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="lastName" className="mb-2 block text-sm text-gray-300">
                      Last Name
                    </label>
                    <Input
                      id="lastName"
                      {...register('lastName')}
                      placeholder="Your last name"
                      className="bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500"
                      disabled={isSubmitting}
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-400">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-sm text-gray-300">
                    Email
                  </label>
                  <Input
                    id="email"
                    {...register('email')}
                    type="email"
                    placeholder="your.email@example.com"
                    className="bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500"
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="subject" className="mb-2 block text-sm text-gray-300">
                    Subject
                  </label>
                  <Input
                    id="subject"
                    {...register('subject')}
                    placeholder="Project discussion"
                    className="bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500"
                    disabled={isSubmitting}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-sm text-red-400">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className="mb-2 block text-sm text-gray-300">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    {...register('message')}
                    placeholder="Tell me about your project..."
                    rows={5}
                    className="resize-none bg-black/50 text-white placeholder:text-gray-400 dark:border-white/40 dark:focus-visible:border-emerald-500"
                    disabled={isSubmitting}
                  />
                  {errors.message && (
                    <p className="mt-1 text-sm text-red-400">{errors.message.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-500 py-3 text-black hover:bg-emerald-400 focus-visible:ring-white disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </Button>
              </form>
            </Card>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <h3 className="mb-6 text-2xl text-white">Let's connect</h3>
              <p className="mb-8 leading-relaxed text-gray-400">
                I'm currently available for freelance work and full-time opportunities. Whether you
                have a project in mind or just want to chat about technology, I'd love to hear from
                you.
              </p>
            </div>

            <div className="space-y-4">
              {contactInfo.map((info, index) => (
                <motion.a
                  key={info.label}
                  href={info.href}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="group flex items-center space-x-4 rounded-lg border border-white/10 bg-gray-900/50 p-4 transition-all duration-300 hover:border-emerald-500/50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 transition-all duration-300 group-hover:bg-emerald-500/30">
                    <info.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">{info.label}</p>
                    <p className="text-white">{info.value}</p>
                  </div>
                </motion.a>
              ))}
            </div>

            <div className="pt-8">
              <h4 className="mb-4 text-lg text-white">Follow me</h4>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    {...(social.href.startsWith('http')
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/10 text-white transition-all duration-300 hover:bg-emerald-500 hover:text-black"
                  >
                    <social.icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 border-t border-white/10 pt-8 text-center"
        >
          <p className="text-gray-400">
            © {new Date().getFullYear()} David Crivac. Designed and built with React and Tailwind
            CSS.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
