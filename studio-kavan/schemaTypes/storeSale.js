// studio-kavan/schemaTypes/storeSale.js
// Takes a percentage off every product on the site until the end date.
import {defineField, defineType} from 'sanity'

export const storeSale = defineType({
  name: 'storeSale',
  title: 'Store-wide Sale',
  type: 'document',
  fields: [
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Turn off to end the sale early.',
      initialValue: true,
    }),
    defineField({
      name: 'percentOff',
      title: 'Percent Off',
      type: 'number',
      description: 'e.g. 20 means every item is 20% off. Applies to extra tops and add-ons too.',
      validation: (rule) => rule.required().min(1).max(90),
    }),
    defineField({
      name: 'endsAt',
      title: 'Ends At',
      type: 'datetime',
      description: 'Prices go back to normal automatically after this date/time.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'notes',
      title: 'Internal Notes',
      type: 'text',
      description: 'Not shown to customers. For your own reference.',
      rows: 2,
    }),
  ],
  preview: {
    select: {
      active: 'isActive',
      percentOff: 'percentOff',
      endsAt: 'endsAt',
    },
    prepare({active, percentOff, endsAt}) {
      const until = endsAt ? new Date(endsAt).toLocaleString() : 'no end date'
      const expired = endsAt && new Date(endsAt).getTime() < Date.now()
      return {
        title: `${percentOff ?? '?'}% off everything`,
        subtitle: `Until ${until}${!active ? ' · Inactive' : expired ? ' · Ended' : ''}`,
      }
    },
  },
})
