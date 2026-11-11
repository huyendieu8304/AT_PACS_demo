export class DicomResponseParser {
    static parseFindResponses(output) {
        const matches = [];

        const sections = output.split(/Find Response:\s*\d+\s*\(Pending\)/i);

        // sections[0] là phần request/log trước response.
        // Các phần còn lại chứa matching responses.
        for (let i = 1; i < sections.length; i++) {
            const section = sections[i].split(/Received Final Find Response/i)[0];

            const patientId = this.extractTag(section, '0010,0020');
            const patientName = this.extractTag(section, '0010,0010');

            if (patientId) {
                matches.push({
                    patientId,
                    patientName,
                });
            }
        }

        const completedSuccessfully = /Received Final Find Response\s*\(Success\)/i.test(output);

        return {
            success: completedSuccessfully,
            matches,
        };
    }

    static extractTag(text, tag) {
        const escapedTag = tag.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        const regex = new RegExp(
            `\\(${escapedTag}\\)[^\\[]*\\[([^\\]]*)\\]`,
            'i'
        );

        const match = text.match(regex);

        return match ? match[1].trim() : null;
    }
}

