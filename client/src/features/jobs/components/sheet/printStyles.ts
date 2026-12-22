export const PRINT_STYLES = `
            @media print {
                body {
                background: white !important;
                }

                body * {
                visibility: hidden !important;
                }

                #job-intake-wrapper,
                #job-intake-wrapper * {
                visibility: visible !important;
                }

                #job-intake-wrapper {
                position: absolute !important;
                inset: 0 !important;
                width: 100% !important;
                min-height: 100% !important;
                background: white !important;
                padding: 0 !important;
                overflow: visible !important;
                }

                #job-intake-sheet,
                #job-intake-back {
                width: 194mm !important;
                height: 268mm !important;
                max-height: 268mm !important;
                box-sizing: border-box !important;
                overflow: hidden !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                margin: 0 auto !important;
                padding: 3mm !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                font-size: 8.5px !important;
                }

                html,
                body {
                margin: 0 !important;
                padding: 0 !important;
                }

                #job-intake-sheet {
                page-break-after: always !important;
                break-after: page !important;
                }

                #job-intake-back {
                margin-top: 0 !important;
                }

                #job-intake-sheet .mt-3,
                #job-intake-back .mt-3 {
                margin-top: 4px !important;
                }

                #job-intake-sheet .p-2,
                #job-intake-back .p-2 {
                padding: 3px !important;
                }

                #job-intake-sheet .h-20 {
                height: 40px !important;
                }

                #job-intake-sheet .h-24 {
                height: 50px !important;
                }

                #job-intake-sheet .min-h-16 {
                min-height: 30px !important;
                }

                #job-intake-sheet .min-h-24 {
                min-height: 40px !important;
                }

                #job-intake-back .h-6 {
                height: 16px !important;
                }

                #job-intake-back .p-1 {
                padding: 2px !important;
                }

                #job-intake-back .mt-4 {
                margin-top: 4px !important;
                }

                #job-intake-back .min-h-20 {
                min-height: 30px !important;
                }

                .no-print {
                display: none !important;
                }

                @page {
                size: A4 portrait;
                margin: 5mm;
                }
            }
            `
