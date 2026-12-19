import React from 'react'

import type { InfoBandBlock as Props } from '@/payload-types'
import { SectionHeading } from '@/components/Activities'

export const InfoBandComponent: React.FC<Props> = ({ eyebrow, heading, text, rows, tableHeadingLeft, tableHeadingRight }) => (
  <section className="bg-foreground text-white" data-testid="info-band">
    <div className="container flex flex-col gap-12 py-16 lg:flex-row">
      <div className="flex flex-1 flex-col gap-4">
        <SectionHeading eyebrow={eyebrow} heading={heading} invert />
        {text && <p className="whitespace-pre-line text-white/85">{text}</p>}
      </div>
      {rows && rows.length > 0 && (
        <div className="flex-1 self-start rounded-3xl border border-white/25 p-6">
          <table className="w-full text-left">
            {(tableHeadingLeft || tableHeadingRight) && (
              <thead>
                <tr className="text-[#009F8E]">
                  <th className="pb-2 pr-4 font-semibold">{tableHeadingLeft}</th>
                  <th className="pb-2 font-semibold">{tableHeadingRight}</th>
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id ?? i} className="border-t border-white/15 align-top">
                  <th scope="row" className="py-2.5 pr-4 font-normal text-white/85">{row.label}</th>
                  <td className="whitespace-pre-line py-2.5">{row.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>
)
