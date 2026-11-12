import {test,  expect} from '../../fixtures/pacsFixtures';
import {randomUUID} from "node:crypto";

test('PACS-13 - C-FIND Negative Case', async ({
                                                  dicomClient,
                                              }) => {
    // ARRANGE: Generate a Patient ID that should not exist
    const invalidPatientId =
        `NOTFOUND_${randomUUID().replace(/-/g, '').slice(0, 12)}`;

    // ACT: Search Studies by Patient ID
    const result = await dicomClient.findStudiesByPatientId(
        invalidPatientId
    );

    console.log('C-FIND Negative Result:', result);

    // ASSERT 1: C-FIND completed successfully
    expect(
        result.success,
        result.error || result.output
    ).toBe(true);

    // ASSERT 2: No matching Study returned
    expect(result.matches).toEqual([]);

    expect(result.output).toContain('Association Accepted');

    expect(result.output).toContain('Received Final Find Response (Success)');
});