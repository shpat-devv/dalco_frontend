import { FormControl } from '@angular/forms';
import { parseUserIds, requiredText, userIdList, wholeNumber } from './validators';

describe('validators', () => {
  it('requiredText refuses empty text and only spaces', () => {
    expect(requiredText(new FormControl(''))).toEqual({ required: true });
    expect(requiredText(new FormControl('   '))).toEqual({ required: true });
    expect(requiredText(new FormControl('a'))).toBeNull();
  });

  it('wholeNumber refuses decimals', () => {
    expect(wholeNumber(new FormControl(1.5))).toEqual({ wholeNumber: true });
    expect(wholeNumber(new FormControl(2))).toBeNull();
    expect(wholeNumber(new FormControl(null))).toBeNull();
  });

  it('parseUserIds turns text into numbers', () => {
    expect(parseUserIds('3, 5,8 ,')).toEqual([3, 5, 8]);
  });

  it('userIdList accepts only unique, positive ids', () => {
    const validate = (text: string) => userIdList(new FormControl(text));
    expect(validate('3, 5')).toBeNull();
    expect(validate('')).toEqual({ required: true });
    expect(validate('3, abc')).toEqual({ userIdFormat: true });
    expect(validate('0')).toEqual({ userIdFormat: true });
    expect(validate('-1')).toEqual({ userIdFormat: true });
    expect(validate('3, 3')).toEqual({ userIdDuplicate: true });
    const tooManyIds = Array.from({ length: 101 }, (_, index) => index + 1).join(',');
    expect(validate(tooManyIds)).toEqual({ userIdCount: { max: 100 } });
  });
});
