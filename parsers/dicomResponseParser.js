export class DicomResponseParser {
    static parseFindResponses(output, tagMap = {}) {
        const matches = [];

        if (!output || typeof output !== 'string') {
            return {
                success: false,
                matches: [],
            };
        }

        /*
             * tách từng matching response:
             *
             * Find Response: 1 (Pending)
             * ...
             * Find Response: 2 (Pending)
             * ...
             * Received Final Find Response (Success)
             */
        const sections = output.split(/Find Response:\s*\d+\s*\(Pending\)/i);

        // sections[0] là phần request/log trước response.
        // Các phần còn lại chứa matching responses.
        for (let i = 1; i < sections.length; i++) {
            const responseSection = sections[i].split(
                /(?=Find Response:\s*\d+\s*\(Pending\))|Received Final Find Response/i
            )[0];

            const parsedMatch = {};
            for (const [propertyName, tag] of Object.entries(tagMap)) {
                parsedMatch[propertyName] = this.extractTag(
                    responseSection,
                    tag
                );
            }

            /*
           * Chỉ thêm response khi có ít nhất một tag có giá trị.
           * Tránh đưa object toàn null vào matches.
           */
            const hasValue = Object.values(parsedMatch).some(
                (value) => value !== null
            );

            if (hasValue) {
                matches.push(parsedMatch);
            }
        }

        const completedSuccessfully = /Received Final Find Response\s*\(Success\)/i.test(output);

        return {
            success: completedSuccessfully,
            matches,
        };
    }

    static extractTag(text, tag) {
        if (!text || !tag) {
            return null;
        }

        const normalizedTag = tag
            .replace(/[()]/g, '')
            .trim();

        const escapedTag = normalizedTag.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        /*
        * Ví dụ dòng DCMTK:
        *
        * (0020,000d) UI [1.2.826...] # 64, 1 StudyInstanceUID
        */
        const regex = new RegExp(
            `\\(${escapedTag}\\)[^\\[]*\\[([^\\]]*)\\]`,
            'i'
        );

        const match = text.match(regex);

        return match
            ? match[1].replace(/\0+$/g, '').trim()
            : null;
    }

    static parsePatientFindResponses(output) {
        return this.parseFindResponses(output, {
            patientId: '0010,0020',
            patientName: '0010,0010',
        });
    }

    static parseStudyFindResponses(output) {
        return this.parseFindResponses(output, {
            patientId: '0010,0020',
            studyInstanceUid: '0020,000d',
            studyDescription: '0008,1030',
            studyDate: '0008,0020',
            accessionNumber: '0008,0050',
        });
    }

}

